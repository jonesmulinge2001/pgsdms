/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { StateMachine } from '../../common/state-machine/state-machine';
import {
  StateMachineDefinition,
  TransitionContext,
} from '../../common/state-machine/state-machine.types';
import { Role } from '../../common/enums/role.enum';

/**
 * Module 1 — Admissions Management workflow.
 *
 * DRAFT -> SUBMITTED -> DEPT_REVIEW -> FACULTY_REVIEW -> BPGS_REVIEW -> ADMITTED
 * with a REJECT event available at each review stage (per §4.4: an
 * application cannot advance to Faculty review until Department review is
 * Accepted — modelled here as REJECT being a dead end rather than allowing
 * the machine to skip stages).
 */
export type ApplicationState =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'DEPT_REVIEW'
  | 'DEPT_REJECTED'
  | 'FACULTY_REVIEW'
  | 'FACULTY_REJECTED'
  | 'BPGS_REVIEW'
  | 'ADMITTED'
  | 'REJECTED';

export type ApplicationEvent =
  | 'SUBMIT'
  | 'BOTH_REFEREE_REPORTS_RECEIVED'
  | 'DEPT_ACCEPT'
  | 'DEPT_REJECT'
  | 'FACULTY_ACCEPT'
  | 'FACULTY_REJECT'
  | 'BPGS_ACCEPT'
  | 'BPGS_REJECT';

export interface ApplicationTransitionPayload {
  applicationId: string;
  refereeReportsReceived?: boolean;
  directorOverride?: boolean; // §4.4 explicit override, logged as an audit event
  comments?: string;
}

export type ApplicationContext = TransitionContext<
  { role: Role },
  ApplicationTransitionPayload
>;

const definition: StateMachineDefinition<
  ApplicationState,
  ApplicationEvent,
  ApplicationContext
> = {
  initial: 'DRAFT',
  transitions: [
    {
      from: 'DRAFT',
      event: 'SUBMIT',
      to: 'SUBMITTED',
      allowedRoles: [Role.APPLICANT],
    },
    {
      // Both referee reports must be received before Department can act,
      // unless the Director exercises an explicit, logged override (§4.4).
      from: 'SUBMITTED',
      event: 'BOTH_REFEREE_REPORTS_RECEIVED',
      to: 'DEPT_REVIEW',
      guard: (ctx) =>
        !!ctx.payload?.refereeReportsReceived ||
        !!ctx.payload?.directorOverride,
    },
    {
      from: 'DEPT_REVIEW',
      event: 'DEPT_ACCEPT',
      to: 'FACULTY_REVIEW',
      allowedRoles: [Role.HOD],
    },
    {
      from: 'DEPT_REVIEW',
      event: 'DEPT_REJECT',
      to: 'DEPT_REJECTED',
      allowedRoles: [Role.HOD],
    },
    {
      from: 'FACULTY_REVIEW',
      event: 'FACULTY_ACCEPT',
      to: 'BPGS_REVIEW',
      allowedRoles: [Role.DEAN],
    },
    {
      from: 'FACULTY_REVIEW',
      event: 'FACULTY_REJECT',
      to: 'FACULTY_REJECTED',
      allowedRoles: [Role.DEAN],
    },
    {
      from: 'BPGS_REVIEW',
      event: 'BPGS_ACCEPT',
      to: 'ADMITTED',
      allowedRoles: [Role.DIRECTOR_PGS],
    },
    {
      from: 'BPGS_REVIEW',
      event: 'BPGS_REJECT',
      to: 'REJECTED',
      allowedRoles: [Role.DIRECTOR_PGS],
    },
  ],
};

@Injectable()
export class ApplicationStateMachine extends StateMachine<
  ApplicationState,
  ApplicationEvent,
  ApplicationContext
> {
  constructor() {
    super(definition);
  }
}
