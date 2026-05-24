import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'The refresh token issued during login/registration', example: 'some-refresh-token-string' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
