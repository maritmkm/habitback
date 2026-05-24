import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HabitsService } from './habits.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, UserPayload } from '../common/decorators/current-user.decorator';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';

@ApiTags('Habits')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('habits')
export class HabitsController {
  constructor(private habitsService: HabitsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new habit' })
  @ApiResponse({ status: 201, description: 'Habit created successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  create(@CurrentUser() user: UserPayload, @Body() dto: CreateHabitDto) {
    return this.habitsService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List user habits with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'List of habits with metadata.' })
  findAll(
    @CurrentUser() user: UserPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.habitsService.findAll(user.userId, page ? +page : 1, limit ? +limit : 10);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific habit' })
  @ApiResponse({ status: 200, description: 'Habit details.' })
  @ApiResponse({ status: 404, description: 'Habit not found.' })
  findOne(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.habitsService.findOne(id, user.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a habit' })
  @ApiResponse({ status: 200, description: 'Habit updated successfully.' })
  @ApiResponse({ status: 404, description: 'Habit not found.' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: UserPayload,
    @Body() dto: UpdateHabitDto,
  ) {
    return this.habitsService.update(id, user.userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a habit' })
  @ApiResponse({ status: 200, description: 'Habit deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Habit not found.' })
  remove(@Param('id') id: string, @CurrentUser() user: UserPayload) {
    return this.habitsService.remove(id, user.userId);
  }

  @Post(':id/toggle')
  @ApiOperation({ summary: 'Toggle completion of a habit on a given date (defaults to today in user timezone)' })
  @ApiResponse({ status: 200, description: 'Habit completion state toggled.' })
  @ApiResponse({ status: 404, description: 'Habit not found.' })
  toggleCompletion(
    @Param('id') id: string,
    @CurrentUser() user: UserPayload,
    @Body('date') date?: string,
  ) {
    return this.habitsService.toggleCompletion(id, user.userId, date);
  }
}
