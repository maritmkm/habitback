import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, UserPayload } from '../common/decorators/current-user.decorator';
import { PushSubscriptionDto } from './dto/push-subscription.dto';
import { FcmTokenDto } from './dto/fcm-token.dto';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile details' })
  @ApiResponse({ status: 200, description: 'Profile returned successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  getProfile(@CurrentUser() user: UserPayload) {
    return this.usersService.findById(user.userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile details' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  updateProfile(@CurrentUser() user: UserPayload, @Body() dto: { name?: string; timezone?: string }) {
    return this.usersService.updateProfile(user.userId, dto);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid old password.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  changePassword(
    @CurrentUser() user: UserPayload,
    @Body() dto: { oldPassword?: string; newPassword?: string }
  ) {
    return this.usersService.changePassword(user.userId, dto.oldPassword || '', dto.newPassword || '');
  }

  @Post('push-subscription')
  @ApiOperation({ summary: 'Register a web push subscription for notifications' })
  @ApiResponse({ status: 201, description: 'Subscription added successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  addPushSubscription(@CurrentUser() user: UserPayload, @Body() dto: PushSubscriptionDto) {
    return this.usersService.addPushSubscription(user.userId, dto);
  }

  @Post('push-subscription/remove')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a web push subscription' })
  @ApiResponse({ status: 200, description: 'Subscription removed successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  removePushSubscription(@CurrentUser() user: UserPayload, @Body('endpoint') endpoint: string) {
    return this.usersService.removePushSubscription(user.userId, endpoint);
  }

  @Post('fcm-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Register or update user FCM token' })
  @ApiResponse({ status: 200, description: 'FCM token updated successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  updateFcmToken(@CurrentUser() user: UserPayload, @Body() dto: FcmTokenDto) {
    return this.usersService.updateFcmToken(user.userId, dto.token);
  }
}
