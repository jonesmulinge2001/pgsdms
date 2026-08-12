/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReportApprovalStage, ApprovalDecision } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { hashRecord } from '../../common/utils/hash.util';

import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { ProgressReportStateMachine, ProgressReportState } from 'src/common/state-machine/progress-report-state-machine';
import { CreateReportDto } from './dto/create-progress-report.dto';
import { ReviewReportDto } from './dto/review-progress-report.dto';

@Injectable()
export class ProgressReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly stateMachine: ProgressReportStateMachine,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  async create(studentUser: AuthenticatedUser, dto: CreateReportDto) {
    const student = await this.studentForUser(studentUser.id);
    
    // Get the active supervisor allocation for this student
    const allocation = await this.prisma.allocation.findFirst({
      where: { 
        studentId: student.id, 
        isActive: true,
        isPrimary: true // Optional: if you want only primary supervisors
      }
    });
  
    if (!allocation) {
      throw new ForbiddenException('No active supervisor allocation found for this student');
    }
  
    return this.prisma.progressReport.create({
      data: { 
        studentId: student.id, 
        supervisorId: allocation.supervisorId,
        status: 'DRAFT', 
        ...dto 
      },
    });
  }

  async submit(reportId: string, studentUser: AuthenticatedUser) {
    const report = await this.getOrThrow(reportId);
    const student = await this.studentForUser(studentUser.id);
    if (report.studentId !== student.id) throw new ForbiddenException();

    const event = report.status === 'DRAFT' ? 'SUBMIT' : 'RESUBMIT';
    return this.transition(report.id, report.status as ProgressReportState, event, studentUser, {});
  }

  /**
   * Supervisor decision (stage 1). Confirms the approver is the student's
   * genuinely allocated supervisor before allowing the transition — the same
   * "intelligence" principle the proposal calls for in claims (§9.1) applies
   * here too.
   */
  async supervisorReview(reportId: string, supervisor: AuthenticatedUser, dto: ReviewReportDto) {
    const report = await this.getOrThrow(reportId);
    await this.assertActiveSupervisor(report.studentId, supervisor.id);

    const event = dto.approved ? 'SUPERVISOR_APPROVE' : 'SUPERVISOR_REJECT';
    const nextState = await this.transition(report.id, report.status as ProgressReportState, event, supervisor, { comments: dto.comments });
    await this.recordApproval(reportId, ReportApprovalStage.SUPERVISOR, supervisor.id, dto);
    return nextState;
  }

  /** Director decision (stage 2) — COD is intentionally not in this chain (§7.2). */
  async directorReview(reportId: string, director: AuthenticatedUser, dto: ReviewReportDto) {
    const report = await this.getOrThrow(reportId);
    const event = dto.approved ? 'DIRECTOR_APPROVE' : 'DIRECTOR_REJECT';
    const nextState = await this.transition(report.id, report.status as ProgressReportState, event, director, { comments: dto.comments });
    await this.recordApproval(reportId, ReportApprovalStage.DIRECTOR, director.id, dto);
    return nextState;
  }

  private async recordApproval(reportId: string, stage: ReportApprovalStage, approverId: string, dto: ReviewReportDto) {
    const secret = this.config.get<string>('audit.hashSecret')!;
    const recordHash = hashRecord(secret, { reportId, stage, approverId, approved: dto.approved, timestamp: Date.now() });
    await this.prisma.reportApprovalEvent.create({
      data: {
        reportId,
        stage,
        approverId,
        decision: dto.approved ? ApprovalDecision.APPROVED : ApprovalDecision.REJECTED,
        comments: dto.comments,
        recordHash,
      },
    });
  }

  private async transition(
    reportId: string,
    fromState: ProgressReportState,
    event: Parameters<ProgressReportStateMachine['fire']>[1],
    actor: AuthenticatedUser,
    payload: Record<string, unknown>,
  ) {
    const toState = await this.stateMachine.fire(fromState, event, {
      actor: { role: actor.role as Role },
      payload: { reportId, ...payload },
    });

    const updated = await this.prisma.progressReport.update({
      where: { id: reportId },
      data: { status: toState, submittedAt: toState === 'SUBMITTED' ? new Date() : undefined },
    });

    await this.audit.recordTransition({
      entityType: 'ProgressReport',
      entityId: reportId,
      fromState,
      toState,
      actorId: actor.id,
      metadata: { event },
    });

    return updated;
  }

  private async assertActiveSupervisor(studentId: string, supervisorId: string) {
    const allocation = await this.prisma.allocation.findFirst({
      where: { studentId, supervisorId, isActive: true },
    });
    if (!allocation) {
      throw new ForbiddenException('You are not the currently allocated supervisor for this student');
    }
    return allocation;
  }

  private async studentForUser(userId: string) {
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (!student) throw new NotFoundException('No student profile for this user');
    return student;
  }

  private async getOrThrow(reportId: string) {
    const report = await this.prisma.progressReport.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Progress report not found');
    return report;
  }

  async myReports(studentUserId: string) {
    const student = await this.studentForUser(studentUserId);
    return this.prisma.progressReport.findMany({ where: { studentId: student.id }, include: { approvals: true } });
  }

  async supervisorQueue(supervisorId: string) {
    const allocations = await this.prisma.allocation.findMany({ where: { supervisorId, isActive: true } });
    const studentIds = allocations.map((a: { studentId: string }) => a.studentId);
    return this.prisma.progressReport.findMany({ where: { studentId: { in: studentIds }, status: 'SUBMITTED' } });
  }

  directorQueue() {
    return this.prisma.progressReport.findMany({ where: { status: 'SUPERVISOR_APPROVED' } });
  }
}