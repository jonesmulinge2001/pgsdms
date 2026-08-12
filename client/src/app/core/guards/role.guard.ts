import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

/** Usage in routes: canActivate: [roleGuard([Role.HOD, Role.DEAN])] */
export function roleGuard(allowed: Role[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const role = auth.role();

    if (role && allowed.includes(role)) return true;
    router.navigate(['/forbidden']);
    return false;
  };
}