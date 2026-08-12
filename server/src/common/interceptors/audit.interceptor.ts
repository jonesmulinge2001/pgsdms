/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * Logs every mutating request (method + route + actor) for traceability.
 * Entity-level, hashed audit records (who approved what, old state -> new
 * state) are written explicitly inside each state machine's onTransition
 * hook via AuditService — this interceptor is the coarse request-level log,
 * not a substitute for that.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Audit');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const { method, url, user } = req;
    if (method === 'GET') return next.handle();

    const actor = user?.id ?? 'anonymous';
    return next.handle().pipe(
      tap({
        next: () => this.logger.log(`${method} ${url} by ${actor} — OK`),
        error: (err) => this.logger.warn(`${method} ${url} by ${actor} — FAILED: ${err.message}`),
      }),
    );
  }
}