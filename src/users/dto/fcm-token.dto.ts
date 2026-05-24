import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class FcmTokenDto {
  @ApiProperty({ description: 'The Firebase Cloud Messaging (FCM) token', example: 'd1x...3b8' })
  @IsString()
  @IsNotEmpty()
  token: string;
}
