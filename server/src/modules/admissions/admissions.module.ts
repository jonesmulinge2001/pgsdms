/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AdmissionsController } from './admissions.controller';
import { AdmissionsService } from './admissions.service';
import { AuditModule } from '../audit/audit.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ApplicationStateMachine } from 'src/common/state-machine/application-state-machine';
import { RefereesController } from './referee.controller';

@Module({
  imports: [AuditModule, NotificationsModule],
  controllers: [AdmissionsController, RefereesController],
  providers: [AdmissionsService, ApplicationStateMachine],
})
export class AdmissionsModule {}
