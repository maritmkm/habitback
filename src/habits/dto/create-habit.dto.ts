import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateHabitDto {
  @ApiProperty({ description: 'The title of the habit', example: 'Drink 3L of water' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'How often the habit should be performed', enum: ['daily', 'weekly', 'custom'], default: 'daily' })
  @IsEnum(['daily', 'weekly', 'custom'])
  @IsOptional()
  frequency?: string;
}
