import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OnEvent } from '@nestjs/event-emitter';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Habit, HabitDocument } from '../habits/schemas/habit.schema';
import { Task, TaskDocument } from '../tasks/schemas/task.schema';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class NotificationsService {
  private isVapidConfigured = false;

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Habit.name) private habitModel: Model<HabitDocument>,
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    private configService: ConfigService,
    private firebaseService: FirebaseService,
  ) {
    this.configureVapid();
  }

  private configureVapid() {
    const subject = this.configService.get<string>('VAPID_SUBJECT');
    const publicKey = this.configService.get<string>('VAPID_PUBLIC_KEY');
    const privateKey = this.configService.get<string>('VAPID_PRIVATE_KEY');

    if (subject && publicKey && privateKey) {
      try {
        webpush.setVapidDetails(subject, publicKey, privateKey);
        this.isVapidConfigured = true;
        console.log('[NotificationService] VAPID keys loaded and configured successfully.');
      } catch (error: any) {
        console.warn('[NotificationService] Failed to set VAPID details:', error.message);
      }
    } else {
      console.warn(
        '[NotificationService] VAPID configuration is incomplete. Web push notifications will run in mock mode.',
      );
    }
  }

  @OnEvent('reminder.triggered')
  async handleReminderTriggered(payload: {
    reminderId: string;
    userId: string;
    type: 'habit' | 'task';
    referenceId: string;
    scheduledTime: Date;
  }) {
    const { userId, type, referenceId } = payload;

    const user = await this.userModel.findById(userId);
    if (!user) {
      console.error(`[NotificationService] User ${userId} not found for reminder`);
      return;
    }

    let title = 'Reminder!';
    let body = '';

    if (type === 'habit') {
      const habit = await this.habitModel.findById(referenceId).lean();
      if (!habit) {
        console.warn(`[NotificationService] Habit ${referenceId} not found`);
        return;
      }
      title = 'Habit Completion Time!';
      body = `Don't forget to complete your habit: "${habit.title}"`;
    } else if (type === 'task') {
      const task = await this.taskModel.findById(referenceId).lean();
      if (!task) {
        console.warn(`[NotificationService] Task ${referenceId} not found`);
        return;
      }
      title = 'Task Due Alert!';
      body = `Your task is due: "${task.title}"`;
    }

    console.log(`[NotificationService] Processing notification: "${title}" - "${body}" for user ${user.email}`);

    // 1. Web Push Notification
    if (this.isVapidConfigured && user.pushSubscriptions && user.pushSubscriptions.length > 0) {
      const pushPayload = JSON.stringify({
        notification: {
          title,
          body,
          icon: '/assets/icon.png',
          badge: '/assets/badge.png',
          data: {
            url: type === 'habit' ? '/habits' : '/tasks',
          },
        },
      });

      for (const sub of user.pushSubscriptions) {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.keys.p256dh,
                auth: sub.keys.auth,
              },
            },
            pushPayload,
          );
          console.log(`[NotificationService] Web Push sent successfully to: ${sub.endpoint}`);
        } catch (err: any) {
          console.error(`[NotificationService] Failed to send Web Push to ${sub.endpoint}:`, err.message);

          // If subscription is expired (404/410), clean it up
          if (err.statusCode === 410 || err.statusCode === 404) {
            await this.userModel.findByIdAndUpdate(user._id, {
              $pull: { pushSubscriptions: { endpoint: sub.endpoint } },
            });
            console.log(`[NotificationService] Cleaned up expired subscription: ${sub.endpoint}`);
          }
        }
      }
    } else {
      console.log(
        `[NotificationService] Web Push skipped (subscriptions count: ${user.pushSubscriptions?.length || 0
        }, VAPID configured: ${this.isVapidConfigured})`,
      );
    }

    // 2. Firebase Cloud Messaging (FCM) Notification
    if (user.fcmToken) {
      try {
        await this.sendPushNotification(user.fcmToken, title, body);
      } catch (err: any) {
        // Error logging and stale token cleanup is handled inside sendPushNotification
      }
    }

    // 3. Fallback Mock Email Notification
    console.log(
      `[NotificationService] [Email Fallback] To: ${user.email} | Subject: ${title} | Body: ${body}`,
    );
  }

  /**
   * Helper method to send a Firebase Cloud Messaging (FCM) push notification.
   * Integrates seamlessly with the NestJS injected FirebaseService.
   */
  async sendPushNotification(
    token: string,
    title: string = 'Hello',
    body: string = 'Push notification working',
  ) {
    const firebaseApp = this.firebaseService.getApp();
    if (!firebaseApp) {
      console.warn('[NotificationService] Firebase App is not initialized. Skipping push notification.');
      return null;
    }

    const message = {
      notification: {
        title,
        body,
      },
      token,
    };

    try {
      console.log("message", message)
      const response = await firebaseApp.messaging().send(message);
      console.log(`[NotificationService] FCM notification sent successfully: ${response}`);
      return response;
    } catch (err: any) {
      console.error(`[NotificationService] Failed to send FCM notification:`, err.message);

      // Clean up invalid or unregistered tokens dynamically
      if (
        err.code === 'messaging/registration-token-not-registered' ||
        err.code === 'messaging/invalid-argument' ||
        err.message?.includes('registration-token-not-registered') ||
        err.message?.includes('invalid-argument')
      ) {
        await this.userModel.findOneAndUpdate(
          { fcmToken: token },
          { $unset: { fcmToken: 1 } },
        );
        console.log(`[NotificationService] Cleaned up expired/invalid FCM token: ${token}`);
      }
      throw err;
    }
  }
}
