import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { TaskPriority, TaskStatus } from '../schemas/task.schema';

export class UpdateTaskDto {
  @ApiProperty({ description: 'The title of the task', example: 'Refactor Guards', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ description: 'Detailed description of the task', example: 'Clean up JWT strategy', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Task priority level', enum: TaskPriority, required: false })
  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @ApiProperty({ description: 'Task status', enum: TaskStatus, required: false })
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @ApiProperty({ description: 'The task due date (ISO string)', example: '2026-05-26T18:00:00.000Z', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: string;
}
