import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { PushSubscriptionDto } from './dto/push-subscription.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findById(userId: string) {
    const user = await this.userModel.findById(userId).select('-password -refreshTokenHash').lean();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async addPushSubscription(userId: string, dto: PushSubscriptionDto) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const exists = user.pushSubscriptions.some(sub => sub.endpoint === dto.endpoint);
    if (!exists) {
      user.pushSubscriptions.push(dto);
      await user.save();
    }

    return { success: true, message: 'Push subscription added successfully' };
  }

  async removePushSubscription(userId: string, endpoint: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.pushSubscriptions = user.pushSubscriptions.filter(sub => sub.endpoint !== endpoint);
    await user.save();

    return { success: true, message: 'Push subscription removed successfully' };
  }

  async updateProfile(userId: string, dto: { name?: string; timezone?: string }) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.name !== undefined) {
      user.name = dto.name;
    }
    if (dto.timezone !== undefined) {
      user.timezone = dto.timezone;
    }

    await user.save();
    return this.findById(userId);
  }

  async changePassword(userId: string, oldPassword?: string, newPassword?: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(oldPassword || '', user.password);
    if (!isMatch) {
      throw new BadRequestException('Invalid old password');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters long');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return { success: true, message: 'Password changed successfully' };
  }

  async updateFcmToken(userId: string, token: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.fcmToken = token;
    await user.save();

    return { success: true, message: 'FCM token updated successfully' };
  }
}
