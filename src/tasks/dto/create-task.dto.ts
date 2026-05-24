import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TaskPriority } from '../schemas/task.schema';

export class CreateTaskDto {
  @ApiProperty({ description: 'The title of the task', example: 'Refactor Auth Guards' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'A detailed description of the task', example: 'Clean up JWT guard and strategies', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Task priority level', enum: TaskPriority, default: TaskPriority.MEDIUM, required: false })
  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @ApiProperty({ description: 'The task due date (ISO string)', example: '2026-05-25T18:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  dueDate: string;
}
