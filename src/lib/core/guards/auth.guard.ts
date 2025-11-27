/**
 * Authentication guard
 * @module core/guards
 */

import { inject, PLATFORM_ID } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../auth/services/auth.service';
import { AUTH_CONFIG } from '../../auth/config/auth-config';

/**
 * Guard to protect routes that require authentication
 *
 * @example
 * ```typescript
 * // app.routes.ts
 * import { authGuard } from '@labyrinth/ng-admin-core';
 *
 * export const routes: Routes = [
 *   {
 *     path: 'dashboard',
 *     component: DashboardComponent,
 *     canActivate: [authGuard]
 *   }
 * ];
 * ```
 */
export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const authConfig = inject(AUTH_CONFIG);
  const platformId = inject(PLATFORM_ID);

  // Skip guard on server-side
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  // Check if user is authenticated
  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirect to login with return URL
  const loginRoute = authConfig.routes.login || '/login';
  router.navigate([loginRoute], {
    queryParams: { returnUrl: state.url },
  });

  return false;
};
