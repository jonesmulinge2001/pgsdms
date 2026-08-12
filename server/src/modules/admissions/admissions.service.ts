/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import { ReviewDecision, ReviewStage } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { hashRecord } from '../../common/utils/hash.util';
import { CreateApplicationDto } from './dto/create-application.dto';
import { SubmitRefereeReportDto } from './dto/submit-referee-report.dto';
import { ReviewApplicationDto } from './dto/review-application.dto';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { ApplicationState, ApplicationStateMachine } from 'src/common/state-machine/application-state-machine';

const STAGE_BY_STATE: Partial<Record<ApplicationState, ReviewStage>> = {
  DEPT_REVIEW: ReviewStage.DEPARTMENT,
  FACULTY_REVIEW: ReviewStage.FACULTY,
  BPGS_REVIEW: ReviewStage.BPGS,
};

@Injectable()
export class AdmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly stateMachine: ApplicationStateMachine,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  async createDraft(applicantId: string, dto: CreateApplicationDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    return this.prisma.application.create({
      data: { applicantId, status: 'DRAFT', ...dto },
    });
  }

  async submit(applicationId: string, applicant: AuthenticatedUser) {
    const application = await this.getOrThrow(applicationId);
    if (application.applicantId !== applicant.id) throw new UnauthorizedException();

    const nextState = await this.stateMachine.fire(application.status as ApplicationState, 'SUBMIT', {
      actor: { role: applicant.role as Role },
      payload: { applicationId },
    });

    await this.applyTransition(applicationId, application.status, nextState, applicant.id, {
      action: 'SUBMIT',
    });

    return this.tryAdvancePastRefereeGate(applicationId);
  }

  /** Invited via a one-time secure link — no JWT, so identity comes from the token. */
  async submitRefereeReport(accessToken: string, dto: SubmitRefereeReportDto) {
    const report = await this.prisma.refereeReport.findUnique({ where: { accessToken } });
    if (!report) throw new NotFoundException('Invalid or expired referee link');
    if (report.submittedAt) throw new BadRequestException('This referee report has already been submitted');

    await this.prisma.refereeReport.update({
      where: { id: report.id },
      data: { ...dto, ratings: dto.ratings as any, submittedAt: new Date() },
    });

    await this.tryAdvancePastRefereeGate(report.applicationId);
    return { success: true };
  }

  /** Fires BOTH_REFEREE_REPORTS_RECEIVED once both reports are in (or is a no-op otherwise). */
  private async tryAdvancePastRefereeGate(applicationId: string) {
    const application = await this.getOrThrow(applicationId);
    if (application.status !== 'SUBMITTED') return application;

    const reports = await this.prisma.refereeReport.findMany({ where: { applicationId } });
    const bothReceived = reports.length >= 2 && reports.every((r: { submittedAt: Date | null }) => !!r.submittedAt);
    if (!bothReceived) return application;

    const nextState = await this.stateMachine.fire('SUBMITTED', 'BOTH_REFEREE_REPORTS_RECEIVED', {
      actor: { role: Role.ADMIN },
      payload: { applicationId, refereeReportsReceived: true },
    });

    return this.applyTransition(applicationId, 'SUBMITTED', nextState, undefined, {
      action: 'BOTH_REFEREE_REPORTS_RECEIVED',
    });
  }

  /**
   * Handles Department / Faculty / BPGS review decisions (§4.3). Each accepted
   * review advances the state machine; each review, accepted or not, is
   * recorded as a hashed ApplicationReview row.
   */
  async review(applicationId: string, reviewer: AuthenticatedUser, dto: ReviewApplicationDto) {
    const application = await this.getOrThrow(applicationId);
    const currentState = application.status as ApplicationState;
    const stage = STAGE_BY_STATE[currentState];
    if (!stage) {
      throw new BadRequestException(`Application is not currently awaiting a review decision (state: ${currentState})`);
    }

    const event = this.eventFor(currentState, dto.accepted);

    const nextState = await this.stateMachine.fire(currentState, event, {
      actor: { role: reviewer.role as Role },
      payload: { applicationId, comments: dto.comments, directorOverride: dto.directorOverride },
    });

    const secret = this.config.get<string>('audit.hashSecret')!;
    const recordHash = hashRecord(secret, {
      applicationId,
      stage,
      reviewerId: reviewer.id,
      decision: dto.accepted,
      timestamp: Date.now(),
    });

    await this.prisma.applicationReview.create({
      data: {
        applicationId,
        stage,
        reviewerId: reviewer.id,
        decision: dto.accepted ? ReviewDecision.ACCEPTED : ReviewDecision.REJECTED,
        comments: dto.comments,
        recordHash,
      },
    });

    await this.applyTransition(applicationId, currentState, nextState, reviewer.id, {
      action: event,
      stage,
    });

    if (nextState === 'ADMITTED') {
      await this.admitStudent(applicationId);
    }

    return this.getOrThrow(applicationId);
  }

  private eventFor(state: ApplicationState, accepted: boolean) {
    switch (state) {
      case 'DEPT_REVIEW':
        return accepted ? 'DEPT_ACCEPT' : 'DEPT_REJECT';
      case 'FACULTY_REVIEW':
        return accepted ? 'FACULTY_ACCEPT' : 'FACULTY_REJECT';
      case 'BPGS_REVIEW':
        return accepted ? 'BPGS_ACCEPT' : 'BPGS_REJECT';
      default:
        throw new BadRequestException('No review decision applies to the current state');
    }
  }

  /** On final BPGS acceptance, auto-creates the Student profile — no re-keying (§4.3). */
  private async admitStudent(applicationId: string) {
    const application = await this.getOrThrow(applicationId);
    const existing = await this.prisma.student.findUnique({ where: { applicationId } });
    if (existing) return existing;

    return this.prisma.student.create({
      data: {
        userId: application.applicantId,
        applicationId,
        programme: application.programme,
        department: application.department,
        faculty: application.faculty,
        campus: application.preferredCampus,
      },
    });
  }

  private async applyTransition(
    applicationId: string,
    fromState: string,
    toState: ApplicationState,
    actorId: string | undefined,
    metadata: Record<string, unknown>,
  ) {
    const updated = await this.prisma.application.update({
      where: { id: applicationId },
      data: { status: toState, submittedAt: toState === 'SUBMITTED' ? new Date() : undefined },
    });

    await this.audit.recordTransition({
      entityType: 'Application',
      entityId: applicationId,
      fromState,
      toState,
      actorId,
      metadata,
    });

    await this.notifications.notify({
      toUserId: updated.applicantId,
      subject: 'Application status updated',
      body: `Your application is now: ${toState}`,
    });

    return updated;
  }

  async createRefereeInvite(applicationId: string, data: { refereeName: string; refereeEmail: string; refereeInstitution: string; refereeAddress: string; refereeTelephone: string }) {
    await this.getOrThrow(applicationId);
    return this.prisma.refereeReport.create({
      data: {
        applicationId,
        refereeName: data.refereeName,
        refereeInstitution: data.refereeInstitution,
        refereeAddress: data.refereeAddress,
        refereeTelephone: data.refereeTelephone,
        refereeEmail: data.refereeEmail,
        knownForDuration: '',
        knownInCapacity: '',
        ratings: {},
        overallRanking: '',
        accessToken: randomBytes(24).toString('hex'),
      },
    });
  }

  private async getOrThrow(applicationId: string) {
    const application = await this.prisma.application.findUnique({ where: { id: applicationId } });
    if (!application) throw new NotFoundException('Application not found');
    return application;
  }

  findMine(applicantId: string) {
    return this.prisma.application.findMany({ where: { applicantId }, include: { refereeReports: true, reviews: true } });
  }

  findQueue(stage: ReviewStage) {
    const stateForStage: Record<ReviewStage, ApplicationState> = {
      [ReviewStage.DEPARTMENT]: 'DEPT_REVIEW',
      [ReviewStage.FACULTY]: 'FACULTY_REVIEW',
      [ReviewStage.BPGS]: 'BPGS_REVIEW',
    };
    return this.prisma.application.findMany({ where: { status: stateForStage[stage] } });
  }
}