/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable prettier/prettier */
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  CurrentUser,
  AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { MeetingsService } from './meetings.service';
import { StartMeetingDto, EndMeetingDto } from './dto/log-meeting.dto';

@ApiTags('progress-supervision')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('progress-supervision/meetings')
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Post('start')
  @Roles(Role.SUPERVISOR)
  start(@CurrentUser() user: AuthenticatedUser, @Body() dto: StartMeetingDto) {
    return this.meetingsService.start(user, dto);
  }

  @Post(':id/end')
  @Roles(Role.SUPERVISOR)
  end(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EndMeetingDto,
  ) {
    return this.meetingsService.end(id, user, dto);
  }

  @Get('student/:studentId')
  @Roles(Role.SUPERVISOR, Role.DIRECTOR_PGS, Role.COD, Role.ADMIN)
  logs(@Param('studentId') studentId: string) {
    return this.meetingsService.logsForStudent(studentId);
  }

  @Get('compliance/gaps')
  @Roles(Role.COD, Role.DIRECTOR_PGS)
  gaps() {
    return this.meetingsService.weeklyComplianceGaps();
  }
}
