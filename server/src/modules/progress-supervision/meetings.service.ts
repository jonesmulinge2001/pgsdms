/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { StartMeetingDto, EndMeetingDto } from './dto/log-meeting.dto';

/**
 * Module 5 — Virtual Supervision Meetings and Logs (§8). No audio/video is
 * stored; only session metadata (participant IDs, timing, a unique session
 * ID, optional notes), which stands as evidence of active supervision.
 */
@Injectable()
export class MeetingsService {
  constructor(private readonly prisma: PrismaService) {}

  async start(supervisor: AuthenticatedUser, dto: StartMeetingDto) {
    const allocation = await this.prisma.allocation.findFirst({
      where: {
        studentId: dto.studentId,
        supervisorId: supervisor.id,
        isActive: true,
      },
    });
    if (!allocation)
      throw new ForbiddenException(
        'Not the allocated supervisor for this student',
      );

    return this.prisma.supervisionMeeting.create({
      data: {
        studentId: dto.studentId,
        supervisorId: supervisor.id,
        sessionId: randomUUID(),
        startedAt: new Date(),
      },
    });
  }

  async end(
    meetingId: string,
    supervisor: AuthenticatedUser,
    dto: EndMeetingDto,
  ) {
    const meeting = await this.prisma.supervisionMeeting.findUnique({
      where: { id: meetingId },
    });
    if (!meeting) throw new NotFoundException('Meeting not found');
    if (meeting.supervisorId !== supervisor.id) throw new ForbiddenException();

    const endedAt = new Date();
    const durationMins = Math.round(
      (endedAt.getTime() - meeting.startedAt.getTime()) / 60000,
    );

    return this.prisma.supervisionMeeting.update({
      where: { id: meetingId },
      data: { endedAt, durationMins, notes: dto.notes },
    });
  }

  logsForStudent(studentId: string) {
    return this.prisma.supervisionMeeting.findMany({
      where: { studentId },
      orderBy: { startedAt: 'desc' },
    });
  }

  /**
   * Weekly compliance tracker (§8): flags students with no logged meeting in
   * the last 7 days, for the COD/Director dashboards.
   */
  async weeklyComplianceGaps() {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const students = await this.prisma.student.findMany({
      include: { supervisionMeetings: true },
    });
    type StudentWithMeetings = (typeof students)[number];
    return students
      .filter(
        (s: StudentWithMeetings) =>
          !s.supervisionMeetings.some(
            (m: { startedAt: Date }) => m.startedAt >= weekAgo,
          ),
      )
      .map((s: StudentWithMeetings) => ({
        studentId: s.id,
        department: s.department,
        programme: s.programme,
      }));
  }
}
