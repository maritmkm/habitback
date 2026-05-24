import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Habit, HabitSchema } from '../habits/schemas/habit.schema';
import { Task, TaskSchema } from '../tasks/schemas/task.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Habit.name, schema: HabitSchema },
      { name: Task.name, schema: TaskSchema },
    ]),
    ConfigModule,
  ],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationModule {}
