import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ description: 'The full name of the user', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'The email address of the user', example: 'john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'The password (min 6 characters)', example: 'secret123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ description: 'The user timezone', example: 'America/New_York', required: false, default: 'UTC' })
  @IsString()
  @IsOptional()
  timezone?: string;
}
