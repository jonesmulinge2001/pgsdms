/* eslint-disable prettier/prettier */
import {
  ForbiddenTransitionError,
  GuardRejectedError,
  IllegalTransitionError,
  StateMachineDefinition,
  Transition,
  TransitionContext,
} from './state-machine.types';

/**
 * StateMachine<TState, TEvent, TContext>
 *
 * A small, dependency-free FSM engine. Each domain module (admissions,
 * progress-supervision, claims) instantiates one with its own transition
 * table and calls `.fire()` from its service layer instead of hand-rolling
 * status checks. This is what makes "who can move a record from X to Y, and
 * under what condition" auditable and testable in one place, independent of
 * HTTP or Prisma.
 */
export class StateMachine<
  TState extends string,
  TEvent extends string,
  TContext extends TransitionContext<{ role: string }> = TransitionContext<{
    role: string;
  }>,
> {
  private readonly transitions: Transition<TState, TEvent, TContext>[];
  readonly initial: TState;

  constructor(definition: StateMachineDefinition<TState, TEvent, TContext>) {
    this.initial = definition.initial;
    this.transitions = definition.transitions;
  }

  /** All events that could theoretically be fired from a state, ignoring role/guard. */
  eventsFrom(state: TState): TEvent[] {
    return this.transitions.filter((t) => t.from === state).map((t) => t.event);
  }

  /** Pure check: is this transition even defined, regardless of actor. */
  canTransition(state: TState, event: TEvent): boolean {
    return this.transitions.some((t) => t.from === state && t.event === event);
  }

  private findTransition(
    state: TState,
    event: TEvent,
  ): Transition<TState, TEvent, TContext> | undefined {
    return this.transitions.find((t) => t.from === state && t.event === event);
  }

  /**
   * Attempt to fire `event` from `currentState`.
   * Throws IllegalTransitionError / ForbiddenTransitionError / GuardRejectedError
   * on failure so callers (services) can translate to the right HTTP exception.
   * Returns the resulting state on success and runs the transition's side effect.
   */
  async fire(
    currentState: TState,
    event: TEvent,
    ctx: TContext,
  ): Promise<TState> {
    const transition = this.findTransition(currentState, event);
    if (!transition) {
      throw new IllegalTransitionError(currentState, event);
    }

    if (
      transition.allowedRoles &&
      !transition.allowedRoles.includes(ctx.actor.role)
    ) {
      throw new ForbiddenTransitionError(ctx.actor.role, event);
    }

    if (transition.guard) {
      const allowed = await transition.guard(ctx);
      if (!allowed) {
        throw new GuardRejectedError(event);
      }
    }

    if (transition.onTransition) {
      await transition.onTransition(ctx);
    }

    return transition.to;
  }
}
