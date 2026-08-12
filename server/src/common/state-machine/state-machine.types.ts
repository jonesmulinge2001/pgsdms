/* eslint-disable prettier/prettier */
/**
 * Generic, framework-agnostic finite state machine primitives.
 *
 * Every workflow in PGDMS (Application, ProgressReport, Claim) is defined
 * declaratively as a transition table using these types, then driven by
 * StateMachine<S, E, C> (see state-machine.ts). This keeps "what can move
 * to what, who is allowed to trigger it, and what side effect fires" in one
 * place per module instead of scattered if/else chains in services.
 */

export interface TransitionContext<TActor = unknown, TPayload = unknown> {
  actor: TActor;
  payload?: TPayload;
}

export interface Transition<
  TState extends string,
  TEvent extends string,
  TContext extends TransitionContext,
> {
  /** State this transition applies from */
  from: TState;
  /** Event/trigger that fires this transition */
  event: TEvent;
  /** State the machine moves to when the transition fires */
  to: TState;
  /**
   * Roles (or any actor predicate) allowed to fire this transition.
   * Enforced by the machine before the guard/action runs.
   */
  allowedRoles?: string[];
  /** Optional additional business-rule guard. Return false to block the transition. */
  guard?: (ctx: TContext) => boolean | Promise<boolean>;
  /** Optional side effect run after a transition is accepted (e.g. persist an approval record). */
  onTransition?: (ctx: TContext) => void | Promise<void>;
}

export interface StateMachineDefinition<
  TState extends string,
  TEvent extends string,
  TContext extends TransitionContext,
> {
  initial: TState;
  transitions: Transition<TState, TEvent, TContext>[];
}

export class IllegalTransitionError extends Error {
  constructor(from: string, event: string) {
    super(`Illegal transition: cannot fire "${event}" from state "${from}"`);
    this.name = 'IllegalTransitionError';
  }
}

export class ForbiddenTransitionError extends Error {
  constructor(role: string, event: string) {
    super(`Role "${role}" is not permitted to fire event "${event}"`);
    this.name = 'ForbiddenTransitionError';
  }
}

export class GuardRejectedError extends Error {
  constructor(event: string) {
    super(`Transition guard rejected event "${event}"`);
    this.name = 'GuardRejectedError';
  }
}
