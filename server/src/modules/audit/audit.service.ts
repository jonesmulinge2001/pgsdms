/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { hashRecord } from '../../common/utils/hash.util';

export interface RecordTransitionInput {
  entityType: 'Application' | 'ProgressReport' | 'Claim' | 'RefereeReport' | 'SupervisionMeeting';
  entityId: string;
  fromState?: string | null;
  toState: string;
  actorId?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  /** Writes an immutable, hashed audit row for a state transition. */
  async recordTransition(input: RecordTransitionInput): Promise<string> {
    const secret = this.config.get<string>('audit.hashSecret')!;
    const recordHash = hashRecord(secret, {
      entityType: input.entityType,
      entityId: input.entityId,
      fromState: input.fromState ?? null,
      toState: input.toState,
      actorId: input.actorId ?? null,
      timestamp: Date.now(),
    });

    await this.prisma.auditLog.create({
      data: {
        entityType: input.entityType,
        entityId: input.entityId,
        action: 'STATE_TRANSITION',
        fromState: input.fromState ?? undefined,
        toState: input.toState,
        actorId: input.actorId,
        metadata: input.metadata as any,
        recordHash,
      },
    });

    return recordHash;
  }
}