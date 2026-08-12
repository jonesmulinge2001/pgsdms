/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { ClaimApprovalStage, ApprovalDecision } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { hashRecord } from '../../common/utils/hash.util';
import { CreateClaimDto } from './dto/create-claim.dto';
import { CertifyClaimDto } from './dto/certify-claim.dto';
import { ApproveClaimDto } from './dto/approve-claim.dto';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { ClaimStateMachine, ClaimState } from 'src/common/state-machine/claims-state-machine';

@Injectable()
export class ClaimsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly stateMachine: ClaimStateMachine,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  /**
   * Claim creation is where the proposal's "intelligence" requirement lives
   * (§9.1): a claimant may only raise a claim against a student they are
   * genuinely allocated/assigned to, and duplicate claims for the same
   * student + service + period are flagged rather than silently accepted.
   * This runs as a precondition *before* the DRAFT record is created —
   * it is a data-integrity rule, not a state-machine transition, because it
   * depends on the Allocation table which the FSM has no visibility into.
   */
  async create(claimant: AuthenticatedUser, dto: CreateClaimDto) {
    const allocation = await this.prisma.allocation.findFirst({
      where: { studentId: dto.studentId, supervisorId: claimant.id, isActive: true },
    });
    if (!allocation) {
      throw new ForbiddenException(
        'You are not the allocated supervisor or assigned examiner for this student — claim rejected by the allocation check',
      );
    }

    const duplicate = await this.prisma.claim.findFirst({
      where: {
        studentId: dto.studentId,
        claimantId: claimant.id,
        servicesRendered: dto.servicesRendered,
        status: { notIn: ['COD_DECLINED', 'DVC_DECLINED'] },
      },
    });
    if (duplicate) {
      throw new BadRequestException(`Duplicate claim: an active claim for the same student and service already exists (${duplicate.id})`);
    }

    return this.prisma.claim.create({
      data: {
        claimantId: claimant.id,
        allocationId: allocation.id,
        status: 'DRAFT',
        ...dto,
      },
    });
  }

  async submit(claimId: string, claimant: AuthenticatedUser) {
    const claim = await this.getOrThrow(claimId);
    if (claim.claimantId !== claimant.id) throw new ForbiddenException();
    return this.transition(claim.id, claim.status as ClaimState, 'SUBMIT', claimant, {});
  }

  /** COD certification — stage 2 of §9.2. */
  async codReview(claimId: string, cod: AuthenticatedUser, dto: CertifyClaimDto) {
    const claim = await this.getOrThrow(claimId);
    const event = dto.certified ? 'COD_CERTIFY' : 'COD_DECLINE';
    const updated = await this.transition(claim.id, claim.status as ClaimState, event, cod, { comments: dto.comments });
    await this.recordApproval(claimId, ClaimApprovalStage.COD, cod.id, dto.certified, dto.comments);
    return updated;
  }

  /** DVC (ARSA) approval — stage 3 of §9.2. */
  async dvcReview(claimId: string, dvc: AuthenticatedUser, dto: ApproveClaimDto) {
    const claim = await this.getOrThrow(claimId);
    const event = dto.approved ? 'DVC_APPROVE' : 'DVC_DECLINE';
    const updated = await this.transition(claim.id, claim.status as ClaimState, event, dvc, { comments: dto.comments });
    await this.recordApproval(claimId, ClaimApprovalStage.DVC_ARSA, dvc.id, dto.approved, dto.comments);
    return updated;
  }

  /**
   * Finance authorisation and payment — stage 4 of §9.2 (official use only).
   * Generates the unique payment reference linking the claim to the eventual
   * bank transaction (§9.3).
   */
  async financePay(claimId: string, financeOfficer: AuthenticatedUser) {
    const claim = await this.getOrThrow(claimId);
    const paymentReference = `PGDMS-PAY-${randomUUID().split('-')[0].toUpperCase()}`;

    const updated = await this.transition(claim.id, claim.status as ClaimState, 'FINANCE_PAY', financeOfficer, {});
    await this.prisma.claim.update({ where: { id: claimId }, data: { paymentReference } });
    await this.recordApproval(claimId, ClaimApprovalStage.FINANCE, financeOfficer.id, true, undefined);

    return { ...updated, paymentReference };
  }

  private async recordApproval(claimId: string, stage: ClaimApprovalStage, approverId: string, approvedOrCertified: boolean, comments?: string) {
    const secret = this.config.get<string>('audit.hashSecret')!;
    const recordHash = hashRecord(secret, { claimId, stage, approverId, decision: approvedOrCertified, timestamp: Date.now() });
    await this.prisma.claimApprovalEvent.create({
      data: {
        claimId,
        stage,
        approverId,
        decision: approvedOrCertified ? ApprovalDecision.APPROVED : ApprovalDecision.REJECTED,
        comments,
        recordHash,
      },
    });
  }

  private async transition(
    claimId: string,
    fromState: ClaimState,
    event: Parameters<ClaimStateMachine['fire']>[1],
    actor: AuthenticatedUser,
    payload: Record<string, unknown>,
  ) {
    const toState = await this.stateMachine.fire(fromState, event, {
      actor: { role: actor.role as Role },
      payload: { claimId, ...payload },
    });

    const updated = await this.prisma.claim.update({
      where: { id: claimId },
      data: { status: toState, submittedAt: toState === 'SUBMITTED' ? new Date() : undefined },
    });

    await this.audit.recordTransition({
      entityType: 'Claim',
      entityId: claimId,
      fromState,
      toState,
      actorId: actor.id,
      metadata: { event },
    });

    await this.notifications.notify({
      toUserId: updated.claimantId,
      subject: 'Claim status updated',
      body: `Your claim is now: ${toState}`,
    });

    return updated;
  }

  private async getOrThrow(claimId: string) {
    const claim = await this.prisma.claim.findUnique({ where: { id: claimId } });
    if (!claim) throw new NotFoundException('Claim not found');
    return claim;
  }

  myClaims(claimantId: string) {
    return this.prisma.claim.findMany({ where: { claimantId }, include: { approvals: true } });
  }

  /** Students an examiner/supervisor may legitimately raise a claim for. */
  eligibleStudents(claimantId: string) {
    return this.prisma.allocation.findMany({
      where: { supervisorId: claimantId, isActive: true },
      include: { student: true },
    });
  }

  codQueue() {
    return this.prisma.claim.findMany({ where: { status: 'SUBMITTED' } });
  }

  dvcQueue() {
    return this.prisma.claim.findMany({ where: { status: 'COD_CERTIFIED' } });
  }

  financeQueue() {
    return this.prisma.claim.findMany({ where: { status: 'DVC_APPROVED' } });
  }
}