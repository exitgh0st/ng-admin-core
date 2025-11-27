/**
 * Role-based access guard
 * @module core/guards
 */

import { inject, PLATFORM_ID } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { PermissionService } from '../../auth/services/permission.service';
import { AUTH_CONFIG } from '../../auth/config/auth-config';

/**
 * Guard data interface for role guard
 */
export interface RoleGuardData {
  /** Required roles (user must have at least one) */
  roles?: string[];
  /** Required permissions (user must have at least one) */
  permissions?: string[];
  /** If true, user must have ALL specified roles/permissions */
  requireAll?: boolean;
}

/**
 * Factory function to create a role guard with specific requirements
 *
 * @example
 * ```typescript
 * // app.routes.ts
 * import { roleGuard } from '@labyrinth/ng-admin-core';
 *
 * export const routes: Routes = [
 *   {
 *     path: 'admin',
 *     component: AdminComponent,
 *     canActivate: [roleGuard(['admin'])]
 *   },
 *   {
 *     path: 'users',
 *     component: UsersComponent,
 *     canActivate: [roleGuard(['admin', 'manager'])]
 *   }
 * ];
 * ```
 */
export function roleGuard(
  roles?: string[],
  permissions?: string[],
  requireAll = false
): CanActivateFn {
  return (route, state) => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);
    const authConfig = inject(AUTH_CONFIG);
    const platformId = inject(PLATFORM_ID);

    // Skip guard on server-side
    if (!isPlatformBrowser(platformId)) {
      return true;
    }

    // Check permissions
    const hasAccess = permissionService.canActivateRoute(roles, permissions, requireAll);

    if (hasAccess) {
      return true;
    }

    // User doesn't have required permissions
    const unauthorizedRoute = authConfig.routes.unauthorized || '/unauthorized';
    router.navigate([unauthorizedRoute]);
    return false;
  };
}

/**
 * Role guard that reads requirements from route data
 *
 * @example
 * ```typescript
 * // app.routes.ts
 * import { roleGuardWithData } from '@labyrinth/ng-admin-core';
 *
 * export const routes: Routes = [
 *   {
 *     path: 'admin',
 *     component: AdminComponent,
 *     canActivate: [roleGuardWithData],
 *     data: {
 *       roles: ['admin'],
 *       permissions: ['admin:access'],
 *       requireAll: false
 *     }
 *   }
 * ];
 * ```
 */
export const roleGuardWithData: CanActivateFn = (route, state) => {
  const permissionService = inject(PermissionService);
  const router = inject(Router);
  const authConfig = inject(AUTH_CONFIG);
  const platformId = inject(PLATFORM_ID);

  // Skip guard on server-side
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  // Get requirements from route data
  const data = route.data as RoleGuardData;
  const roles = data.roles;
  const permissions = data.permissions;
  const requireAll = data.requireAll || false;

  // Check permissions
  const hasAccess = permissionService.canActivateRoute(roles, permissions, requireAll);

  if (hasAccess) {
    return true;
  }

  // User doesn't have required permissions
  const unauthorizedRoute = authConfig.routes.unauthorized || '/unauthorized';
  router.navigate([unauthorizedRoute]);
  return false;
};
