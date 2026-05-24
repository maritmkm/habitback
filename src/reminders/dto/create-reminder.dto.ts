import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsMongoId, IsNotEmpty } from 'class-validator';
import { ReminderType } from '../schemas/reminder.schema';

export class CreateReminderDto {
  @ApiProperty({ description: 'The type of reminder reference', enum: ReminderType })
  @IsEnum(ReminderType)
  @IsNotEmpty()
  type: ReminderType;

  @ApiProperty({ description: 'The MongoDB ObjectId of the associated habit or task', example: '65f123456789abcdef012345' })
  @IsMongoId()
  @IsNotEmpty()
  referenceId: string;

  @ApiProperty({ description: 'The scheduled date-time for the reminder (ISO string)', example: '2026-05-21T09:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  scheduledTime: string;
}
