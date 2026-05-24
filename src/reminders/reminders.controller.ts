import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RemindersService } from './reminders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, UserPayload } from '../common/decorators/current-user.decorator';
import { CreateReminderDto } from './dto/create-reminder.dto';

@ApiTags('Reminders')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('reminders')
export class RemindersController {
  constructor(private remindersService: RemindersService) {}

  @Post()
  @ApiOperation({ summary: 'Schedule a new reminder for a task or habit' })
  @ApiResponse({ status: 201, description: 'Reminder scheduled successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  create(@CurrentUser() user: UserPayload, @Body() dto: CreateReminderDto) {
    return this.remindersService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List scheduled reminders with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'List of reminders with metadata.' })
  findAll(
    @CurrentUser() user: UserPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.remindersService.findAll(user.userId, page ? +page : 1, limit ? +limit : 10);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific reminder' })
  @ApiResponse({ status: 200, description: 'Reminder details.' })
  @ApiResponse({ status: 404, description: 'Reminder not found.' })
  findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.remindersService.findOne(id, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete/cancel a reminder' })
  @ApiResponse({ status: 200, description: 'Reminder cancelled successfully.' })
  @ApiResponse({ status: 404, description: 'Reminder not found.' })
  remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.remindersService.remove(id, user.userId);
  }
}
