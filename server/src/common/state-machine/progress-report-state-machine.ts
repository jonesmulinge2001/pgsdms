/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { StateMachine } from '../../common/state-machine/state-machine';
import {
  StateMachineDefinition,
  TransitionContext,
} from '../../common/state-machine/state-machine.types';
import { Role } from '../../common/enums/role.enum';

/**
 * Module 4 — Progress Reporting workflow (§7.2). Two fixed stages that
 * cannot be bypassed: Supervisor, then Director/Postgraduate School — the
 * COD is deliberately not part of this chain. Rejection at either stage
 * returns the report to DRAFT for resubmission.
 */
export type ProgressReportState =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'SUPERVISOR_APPROVED'
  | 'SUPERVISOR_REJECTED'
  | 'DIRECTOR_APPROVED'
  | 'DIRECTOR_REJECTED';

export type ProgressReportEvent =
  | 'SUBMIT'
  | 'SUPERVISOR_APPROVE'
  | 'SUPERVISOR_REJECT'
  | 'DIRECTOR_APPROVE'
  | 'DIRECTOR_REJECT'
  | 'RESUBMIT';

export interface ProgressReportPayload {
  reportId: string;
  comments?: string;
}

export type ProgressReportContext = TransitionContext<
  { role: Role },
  ProgressReportPayload
>;

const definition: StateMachineDefinition<
  ProgressReportState,
  ProgressReportEvent,
  ProgressReportContext
> = {
  initial: 'DRAFT',
  transitions: [
    {
      from: 'DRAFT',
      event: 'SUBMIT',
      to: 'SUBMITTED',
      allowedRoles: [Role.STUDENT],
    },
    {
      from: 'SUBMITTED',
      event: 'SUPERVISOR_APPROVE',
      to: 'SUPERVISOR_APPROVED',
      allowedRoles: [Role.SUPERVISOR],
    },
    {
      from: 'SUBMITTED',
      event: 'SUPERVISOR_REJECT',
      to: 'SUPERVISOR_REJECTED',
      allowedRoles: [Role.SUPERVISOR],
    },
    {
      from: 'SUPERVISOR_APPROVED',
      event: 'DIRECTOR_APPROVE',
      to: 'DIRECTOR_APPROVED',
      allowedRoles: [Role.DIRECTOR_PGS],
    },
    {
      from: 'SUPERVISOR_APPROVED',
      event: 'DIRECTOR_REJECT',
      to: 'DIRECTOR_REJECTED',
      allowedRoles: [Role.DIRECTOR_PGS],
    },
    {
      from: 'SUPERVISOR_REJECTED',
      event: 'RESUBMIT',
      to: 'SUBMITTED',
      allowedRoles: [Role.STUDENT],
    },
    {
      from: 'DIRECTOR_REJECTED',
      event: 'RESUBMIT',
      to: 'SUBMITTED',
      allowedRoles: [Role.STUDENT],
    },
  ],
};

@Injectable()
export class ProgressReportStateMachine extends StateMachine<
  ProgressReportState,
  ProgressReportEvent,
  ProgressReportContext
> {
  constructor() {
    super(definition);
  }
}
