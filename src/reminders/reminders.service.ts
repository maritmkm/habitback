import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Reminder, ReminderDocument } from './schemas/reminder.schema';
import { CreateReminderDto } from './dto/create-reminder.dto';

@Injectable()
export class RemindersService {
  constructor(
    @InjectModel(Reminder.name) private reminderModel: Model<ReminderDocument>,
    private eventEmitter: EventEmitter2,
  ) {}

  async create(userId: string, dto: CreateReminderDto): Promise<Reminder> {
    const reminder = new this.reminderModel({
      ...dto,
      userId: new Types.ObjectId(userId),
      referenceId: new Types.ObjectId(dto.referenceId),
      isTriggered: false,
    });
    return reminder.save();
  }

  async findAll(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const reminders = await this.reminderModel
      .find({ userId: userId as any })
      .sort({ scheduledTime: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await this.reminderModel.countDocuments({ userId: userId as any });

    return {
      data: reminders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId: string): Promise<Reminder> {
    const reminder = await this.reminderModel.findById(id);
    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }
    if (reminder.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this reminder');
    }
    return reminder;
  }

  async remove(id: string, userId: string) {
    const reminder = await this.reminderModel.findById(id);
    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }
    if (reminder.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this reminder');
    }

    await this.reminderModel.findByIdAndDelete(id);
    return { success: true, message: 'Reminder deleted successfully' };
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleTriggerReminders() {
    const now = new Date();
    // Find all scheduled reminders that are due and not yet triggered
    const dueReminders = await this.reminderModel.find({
      scheduledTime: { $lte: now },
      isTriggered: false,
    });

    if (dueReminders.length === 0) {
      return;
    }

    console.log(`[ReminderScheduler] Found ${dueReminders.length} due reminders at ${now.toISOString()}`);

    for (const reminder of dueReminders) {
      reminder.isTriggered = true;
      await reminder.save();

      // Emit event-driven reminder trigger
      this.eventEmitter.emit('reminder.triggered', {
        reminderId: reminder._id.toString(),
        userId: reminder.userId.toString(),
        type: reminder.type,
        referenceId: reminder.referenceId.toString(),
        scheduledTime: reminder.scheduledTime,
      });
    }
  }
}
