import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateHabitDto {
  @ApiProperty({ description: 'The title of the habit', example: 'Drink 4L of water', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ description: 'How often the habit should be performed', enum: ['daily', 'weekly', 'custom'], required: false })
  @IsEnum(['daily', 'weekly', 'custom'])
  @IsOptional()
  frequency?: string;
}
