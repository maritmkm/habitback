import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Habit, HabitDocument } from './schemas/habit.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { calculateStreak, getLocalDateString, parseLocalDateStringToUTCDate } from '../common/utils/date.utils';

@Injectable()
export class HabitsService {
  constructor(
    @InjectModel(Habit.name) private habitModel: Model<HabitDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(userId: string, dto: CreateHabitDto): Promise<Habit> {
    const habit = new this.habitModel({
      ...dto,
      userId: new Types.ObjectId(userId),
      completedDates: [],
      streak: 0,
    });
    return habit.save();
  }

  async findAll(userId: string, page = 1, limit = 10) {
    const user = await this.userModel.findById(userId).lean();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const skip = (page - 1) * limit;
    const habits = await this.habitModel
      .find({ userId: userId as any })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await this.habitModel.countDocuments({ userId: userId as any });

    // Self-heal and sync streaks on read
    const updatedHabits = await Promise.all(
      habits.map(async (habit) => {
        const currentStreak = calculateStreak(habit.completedDates, user.timezone);
        if (habit.streak !== currentStreak) {
          habit.streak = currentStreak;
          await habit.save();
        }
        return habit;
      }),
    );

    return {
      data: updatedHabits,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId: string): Promise<Habit> {
    const user = await this.userModel.findById(userId).lean();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const habit = await this.habitModel.findById(id);
    if (!habit) {
      throw new NotFoundException('Habit not found');
    }
    if (habit.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this habit');
    }

    const currentStreak = calculateStreak(habit.completedDates, user.timezone);
    if (habit.streak !== currentStreak) {
      habit.streak = currentStreak;
      await habit.save();
    }

    return habit;
  }

  async update(id: string, userId: string, dto: UpdateHabitDto): Promise<Habit> {
    const habit = await this.habitModel.findById(id);
    if (!habit) {
      throw new NotFoundException('Habit not found');
    }
    if (habit.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this habit');
    }

    const updateData = Object.entries(dto).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    Object.assign(habit, updateData);
    return habit.save();
  }

  async remove(id: string, userId: string) {
    const habit = await this.habitModel.findById(id);
    if (!habit) {
      throw new NotFoundException('Habit not found');
    }
    if (habit.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this habit');
    }

    await this.habitModel.findByIdAndDelete(id);
    return { success: true, message: 'Habit deleted successfully' };
  }

  async toggleCompletion(id: string, userId: string, dateStr?: string) {
    const user = await this.userModel.findById(userId).lean();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const habit = await this.habitModel.findById(id);
    if (!habit) {
      throw new NotFoundException('Habit not found');
    }
    if (habit.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this habit');
    }

    // Determine target local date string
    const localDateStr = dateStr || getLocalDateString(new Date(), user.timezone);
    const targetDate = parseLocalDateStringToUTCDate(localDateStr);

    const existsIdx = habit.completedDates.findIndex(
      (d) => d.getTime() === targetDate.getTime(),
    );

    if (existsIdx > -1) {
      // Toggle off: remove completion
      habit.completedDates.splice(existsIdx, 1);
    } else {
      // Toggle on: add completion
      habit.completedDates.push(targetDate);
    }

    // Recalculate streak
    habit.streak = calculateStreak(habit.completedDates, user.timezone);
    await habit.save();

    return habit;
  }
}
