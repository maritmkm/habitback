import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, UserPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Analytics')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get overview dashboard metrics for habits and tasks' })
  @ApiResponse({ status: 200, description: 'Overview metrics aggregated successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  getOverview(@CurrentUser() user: UserPayload) {
    return this.analyticsService.getOverview(user.userId);
  }
}
