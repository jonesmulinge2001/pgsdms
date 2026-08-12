/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { StateMachine } from '../../common/state-machine/state-machine';
import {
  StateMachineDefinition,
  TransitionContext,
} from '../../common/state-machine/state-machine.types';
import { Role } from '../../common/enums/role.enum';

/**
 * Module 6 — Claims workflow (§9.2): DRAFT -> SUBMITTED -> COD_CERTIFIED ->
 * DVC_APPROVED -> PAID, with a decline available at COD and DVC stages.
 * The "intelligence" check (claimant must be a genuinely allocated
 * supervisor/assigned examiner for the named student) is enforced in
 * ClaimsService *before* SUBMIT is fired — it is a precondition on data,
 * not a state-machine guard, because it must run against the Allocation
 * table which the state machine itself has no knowledge of.
 */
export type ClaimState =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'COD_CERTIFIED'
  | 'COD_DECLINED'
  | 'DVC_APPROVED'
  | 'DVC_DECLINED'
  | 'PAID';

export type ClaimEvent =
  | 'SUBMIT'
  | 'COD_CERTIFY'
  | 'COD_DECLINE'
  | 'DVC_APPROVE'
  | 'DVC_DECLINE'
  | 'FINANCE_PAY';

export interface ClaimPayload {
  claimId: string;
  comments?: string;
}

export type ClaimContext = TransitionContext<{ role: Role }, ClaimPayload>;

const definition: StateMachineDefinition<ClaimState, ClaimEvent, ClaimContext> =
  {
    initial: 'DRAFT',
    transitions: [
      {
        from: 'DRAFT',
        event: 'SUBMIT',
        to: 'SUBMITTED',
        allowedRoles: [Role.SUPERVISOR, Role.COD],
      }, // examiners map to SUPERVISOR-equivalent role in this build; see note in ClaimsService
      {
        from: 'SUBMITTED',
        event: 'COD_CERTIFY',
        to: 'COD_CERTIFIED',
        allowedRoles: [Role.COD],
      },
      {
        from: 'SUBMITTED',
        event: 'COD_DECLINE',
        to: 'COD_DECLINED',
        allowedRoles: [Role.COD],
      },
      {
        from: 'COD_CERTIFIED',
        event: 'DVC_APPROVE',
        to: 'DVC_APPROVED',
        allowedRoles: [Role.DVC_ARSA],
      },
      {
        from: 'COD_CERTIFIED',
        event: 'DVC_DECLINE',
        to: 'DVC_DECLINED',
        allowedRoles: [Role.DVC_ARSA],
      },
      {
        from: 'DVC_APPROVED',
        event: 'FINANCE_PAY',
        to: 'PAID',
        allowedRoles: [Role.FINANCE_OFFICER],
      },
    ],
  };

@Injectable()
export class ClaimStateMachine extends StateMachine<
  ClaimState,
  ClaimEvent,
  ClaimContext
> {
  constructor() {
    super(definition);
  }
}
