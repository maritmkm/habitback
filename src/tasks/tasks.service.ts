import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';

@Injectable()
export class TasksService {
  constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}

  async create(userId: string, dto: CreateTaskDto): Promise<Task> {
    const task = new this.taskModel({
      ...dto,
      userId: new Types.ObjectId(userId),
      status: 'pending',
    });
    return task.save();
  }

  async findAll(userId: string, query: QueryTaskDto) {
    const { page = 1, limit = 10, status, priority, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    // Build standard MongoDB filters
    const filter: any = { userId: userId as any };

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    if (startDate || endDate) {
      filter.dueDate = {};
      if (startDate) {
        filter.dueDate.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.dueDate.$lte = new Date(endDate);
      }
    }

    // Execute queries using optimized mongoose fields
    const tasks = await this.taskModel
      .find(filter)
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await this.taskModel.countDocuments(filter);

    return {
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId: string): Promise<Task> {
    const task = await this.taskModel.findById(id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (task.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this task');
    }
    return task;
  }

  async update(id: string, userId: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.taskModel.findById(id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (task.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this task');
    }

    const updateData = Object.entries(dto).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    Object.assign(task, updateData);
    return task.save();
  }

  async complete(id: string, userId: string): Promise<Task> {
    const task = await this.taskModel.findById(id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (task.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this task');
    }

    task.status = TaskStatus.COMPLETED;
    return task.save();
  }

  async remove(id: string, userId: string) {
    const task = await this.taskModel.findById(id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (task.userId.toString() !== userId) {
      throw new ForbiddenException('You do not own this task');
    }

    await this.taskModel.findByIdAndDelete(id);
    return { success: true, message: 'Task deleted successfully' };
  }
}
