/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';

export interface NotificationInput {
  toUserId: string;
  subject: string;
  body: string;
}

/**
 * Thin abstraction over the eventual email/in-app/SMS channels described in
 * the proposal (Section 15.2). Swap the log line for a real email/queue
 * provider without touching any module that calls notify().
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('Notifications');

  async notify(input: NotificationInput): Promise<void> {
    this.logger.log(`-> [${input.toUserId}] ${input.subject}: ${input.body}`);
  }
}