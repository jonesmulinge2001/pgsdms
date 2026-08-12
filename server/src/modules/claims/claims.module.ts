/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ClaimsController } from './claims.controller';
import { ClaimsService } from './claims.service';
import { AuditModule } from '../audit/audit.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ClaimStateMachine } from 'src/common/state-machine/claims-state-machine';

@Module({
  imports: [AuditModule, NotificationsModule],
  controllers: [ClaimsController],
  providers: [ClaimsService, ClaimStateMachine],
})
export class ClaimsModule {}