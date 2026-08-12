/* eslint-disable prettier/prettier */
 
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { CreateReportDto } from './dto/create-progress-report.dto';
import { ReviewReportDto } from './dto/review-progress-report.dto';
import { ProgressReportsService } from './progress-report.service';
@ApiTags('progress-supervision')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('progress-supervision/reports')
export class ProgressReportsController {
  constructor(private readonly reportsService: ProgressReportsService) {}

  @Post()
  @Roles(Role.STUDENT)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateReportDto) {
    return this.reportsService.create(user, dto);
  }

  @Post(':id/submit')
  @Roles(Role.STUDENT)
  submit(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.submit(id, user);
  }

  @Get('mine')
  @Roles(Role.STUDENT)
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.myReports(user.id);
  }

  @Get('supervisor-queue')
  @Roles(Role.SUPERVISOR)
  supervisorQueue(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.supervisorQueue(user.id);
  }

  @Post(':id/supervisor-review')
  @Roles(Role.SUPERVISOR)
  supervisorReview(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: ReviewReportDto) {
    return this.reportsService.supervisorReview(id, user, dto);
  }

  @Get('director-queue')
  @Roles(Role.DIRECTOR_PGS)
  directorQueue() {
    return this.reportsService.directorQueue();
  }

  @Post(':id/director-review')
  @Roles(Role.DIRECTOR_PGS)
  directorReview(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: ReviewReportDto) {
    return this.reportsService.directorReview(id, user, dto);
  }
}