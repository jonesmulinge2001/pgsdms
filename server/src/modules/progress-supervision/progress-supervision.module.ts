/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';

import { MeetingsController } from './meetings.controller';
import { MeetingsService } from './meetings.service';
import { AuditModule } from '../audit/audit.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ProgressReportStateMachine } from 'src/common/state-machine/progress-report-state-machine';
import { ProgressReportsController } from './progress-report.controller';
import { ProgressReportsService } from './progress-report.service';

@Module({
  imports: [AuditModule, NotificationsModule],
  controllers: [ProgressReportsController, MeetingsController],
  providers: [
    ProgressReportsService,
    ProgressReportStateMachine,
    MeetingsService,
  ],
})
export class ProgressSupervisionModule {}
