import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Habit, HabitDocument } from '../habits/schemas/habit.schema';
import { Task, TaskDocument } from '../tasks/schemas/task.schema';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Habit.name) private habitModel: Model<HabitDocument>,
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
  ) {}

  async getOverview(userId: string) {
    // 1. Habit Analytics
    const habits = await this.habitModel.find({ userId: userId as any }).lean();
    const totalHabits = habits.length;

    let totalCompletions = 0;
    let maxStreak = 0;
    let sumStreak = 0;

    for (const habit of habits) {
      totalCompletions += habit.completedDates?.length || 0;
      if (habit.streak > maxStreak) {
        maxStreak = habit.streak;
      }
      sumStreak += habit.streak;
    }

    const averageStreak = totalHabits > 0 ? Number((sumStreak / totalHabits).toFixed(1)) : 0;

    // 2. Task Analytics
    const tasks = await this.taskModel.find({ userId: userId as any }).lean();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const pendingTasks = totalTasks - completedTasks;

    const taskCompletionRate = totalTasks > 0 ? Number(((completedTasks / totalTasks) * 100).toFixed(1)) : 0;

    const priorityCounts = {
      low: tasks.filter((t) => t.priority === 'low').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      high: tasks.filter((t) => t.priority === 'high').length,
    };

    return {
      habits: {
        total: totalHabits,
        totalCompletions,
        bestStreak: maxStreak,
        averageStreak,
        list: habits.map((h) => ({
          id: h._id,
          title: h.title,
          frequency: h.frequency,
          streak: h.streak,
          completionCount: h.completedDates?.length || 0,
        })),
      },
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        pending: pendingTasks,
        completionRate: taskCompletionRate,
        byPriority: priorityCounts,
      },
    };
  }
}
