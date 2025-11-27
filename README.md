# @labyrinth/ng-admin-core

> **A comprehensive Angular library for building admin dashboards and data-driven applications with Material Design, authentication, and authorization.**

[![npm version](https://badge.fury.io/js/%40labyrinth%2Fng-admin-core.svg)](https://www.npmjs.com/package/@labyrinth/ng-admin-core)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## Features

### 🔐 Authentication & Authorization
- **Complete auth system** with login, register, logout, and OAuth support
- **JWT token management** with automatic refresh and expiration handling
- **Permission-based access control** (PBAC) and Role-based access control (RBAC)
- **Session management** with inactivity timeout and cross-tab synchronization
- **Route guards** for protecting routes based on authentication and permissions
- **Conditional rendering** with `*can` and `*cannot` directives

### 🎨 Material Design Integration
- **Pre-configured Material theme** with customizable color palettes
- **Material component overrides** for consistent design
- **Responsive breakpoint service** for adaptive layouts

### 🛠️ Core Utilities
- **Base API service** for RESTful CRUD operations
- **Dialog and notification services** (Material Snackbar + SweetAlert2)
- **Zod validator integration** with Angular Reactive Forms
- **JWT utilities** for token parsing and validation
- **Date utilities** for formatting and relative time
- **String utilities** for capitalization, truncation, and more
- **Form utilities** for validation and error handling
- **Reusable components** (BaseListComponent, SkeletonLoader, EmptyState)
- **Custom pipes** for data formatting (date, truncate, initials, pluralize)
- **Validation schemas** (Zod schemas for auth, user, role)
- **Error interceptor** for global HTTP error handling

### 🎯 Developer Experience
- **TypeScript-first** with full type safety
- **Signal-based** reactivity using Angular signals
- **Standalone components** for better tree-shaking
- **Comprehensive documentation** with examples
- **Industry best practices** baked in

---

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Authentication & Authorization](#authentication--authorization)
  - [Setup](#auth-setup)
  - [Login & Registration](#login--registration)
  - [Permission Checking](#permission-checking)
  - [Route Protection](#route-protection)
  - [OAuth Integration](#oauth-integration)
- [Documentation](#documentation)
- [Examples](#examples)
- [Contributing](#contributing)
- [License](#license)

---

## Installation

**npm:**
```bash
npm install @labyrinth/ng-admin-core
```

**yarn:**
```bash
yarn add @labyrinth/ng-admin-core
```

**pnpm:**
```bash
pnpm add @labyrinth/ng-admin-core
```

### Peer Dependencies

Install the required peer dependencies:

```bash
npm install @angular/common@^20.0.0 \
            @angular/core@^20.0.0 \
            @angular/forms@^20.0.0 \
            @angular/router@^20.0.0 \
            @angular/material@^20.0.0 \
            @angular/cdk@^20.0.0 \
            @angular/animations@^20.0.0 \
            rxjs@^7.8.0 \
            zod@^4.0.0
```

---

## Quick Start

### 1. Configure Your Application

```typescript
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAdminCore, provideAuth, authInterceptor } from '@labyrinth/ng-admin-core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),

    // Core configuration
    provideAdminCore({
      apiBaseUrl: 'https://api.example.com',
    }),

    // Auth configuration
    provideAuth({
      token: {
        storage: 'memory', // 'localStorage', 'sessionStorage', or 'memory'
      },
      session: {
        inactivityTimeout: 30 * 60 * 1000, // 30 minutes
        refreshBeforeExpiry: 2 * 60 * 1000, // 2 minutes
      },
      routes: {
        afterLogin: '/dashboard',
        afterLogout: '/login',
      },
    }),

    // HTTP interceptors
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),
  ],
};
```

### 2. Initialize Auth on App Startup

```typescript
// app.component.ts
import { Component, inject } from '@angular/core';
import { AuthService } from '@labyrinth/ng-admin-core';

@Component({
  selector: 'app-root',
  template: `<router-outlet />`
})
export class AppComponent {
  private authService = inject(AuthService);

  constructor() {
    // Initialize auth (attempts to refresh token if available)
    this.authService.initialize();
  }
}
```

### 3. Create a Login Component

```typescript
// login.component.ts
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@labyrinth/ng-admin-core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
      <mat-form-field appearance="outline">
        <mat-label>Email</mat-label>
        <input matInput formControlName="email" type="email">
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Password</mat-label>
        <input matInput formControlName="password" type="password">
      </mat-form-field>

      <button mat-raised-button color="primary" type="submit"
              [disabled]="loginForm.invalid || authService.loading()">
        @if (authService.loading()) {
          Logging in...
        } @else {
          Login
        }
      </button>

      @if (authService.authError(); as error) {
        <p class="error">{{ error }}</p>
      }
    </form>
  `
})
export class LoginComponent {
  authService = inject(AuthService);
  private fb = inject(FormBuilder);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe();
    }
  }
}
```

---

## Authentication & Authorization

### Auth Setup

The library provides a complete authentication system designed to work with your backend package.

#### Configuration Options

```typescript
interface AuthConfig {
  endpoints: {
    login: string;
    register: string;
    logout: string;
    refresh: string;
    me: string;
    oauth?: {
      google?: string;
      github?: string;
      // ... custom providers
    };
  };

  token: {
    storage?: 'localStorage' | 'sessionStorage' | 'memory';
    accessTokenKey?: string;
    refreshTokenKey?: string;
    headerPrefix?: string;
  };

  session: {
    refreshBeforeExpiry?: number; // milliseconds
    inactivityTimeout?: number; // milliseconds
    enableCrossTabSync?: boolean;
  };

  routes: {
    afterLogin?: string;
    afterLogout?: string;
    unauthorized?: string;
    login?: string;
  };

  http: {
    withCredentials?: boolean; // for cookie-based auth
    skipAuthEndpoints?: string[]; // endpoints that don't need auth header
  };
}
```

### Login & Registration

#### AuthService API

```typescript
import { AuthService } from '@labyrinth/ng-admin-core';

@Component({...})
export class MyComponent {
  authService = inject(AuthService);

  // Login
  login() {
    this.authService.login({
      email: 'user@example.com',
      password: 'password123'
    }).subscribe();
  }

  // Register
  register() {
    this.authService.register({
      email: 'newuser@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      // ... any additional fields your backend expects
    }).subscribe();
  }

  // Logout
  logout() {
    this.authService.logout().subscribe();
  }

  // Get current user
  get currentUser() {
    return this.authService.user();
  }

  // Check authentication
  get isAuthenticated() {
    return this.authService.isAuthenticated();
  }
}
```

### Permission Checking

#### Using PermissionService

```typescript
import { PermissionService } from '@labyrinth/ng-admin-core';

@Component({...})
export class MyComponent {
  permissionService = inject(PermissionService);

  // Check single role
  canDelete = this.permissionService.hasRole('admin');

  // Check multiple roles (ANY)
  canEdit = this.permissionService.hasAnyRole(['admin', 'editor']);

  // Check multiple roles (ALL)
  canManage = this.permissionService.hasAllRoles(['admin', 'manager']);

  // Check permissions
  canCreateUser = this.permissionService.hasPermission('users:create');
  canDeleteUser = this.permissionService.hasPermission('users:delete');

  // Check resource permissions
  canEditPost = this.permissionService.hasResourcePermission('posts', 'edit');

  // Complex permission checks
  canAccessAdminPanel = this.permissionService.can({
    roles: ['admin', 'superadmin'],
    permissions: ['admin:access']
  });

  // Require ALL conditions
  canDeleteUsers = this.permissionService.can({
    roles: ['admin'],
    permissions: ['users:delete']
  }, { requireAll: true });

  // Check if user is admin
  isAdmin = this.permissionService.isAdmin();
}
```

#### Using Directives for Conditional Rendering

```html
<!-- Show only if user has 'admin' role -->
<button *can="{ roles: ['admin'] }" mat-raised-button>
  Delete User
</button>

<!-- Show only if user has specific permission -->
<button *can="{ permissions: ['users:create'] }" mat-raised-button>
  Create User
</button>

<!-- Show if user has admin role OR users:edit permission -->
<button *can="{ roles: ['admin'], permissions: ['users:edit'] }">
  Edit User
</button>

<!-- Require ALL conditions (AND logic) -->
<button *can="{ roles: ['admin'], permissions: ['users:delete'], requireAll: true }">
  Delete User
</button>

<!-- Show alternative content when permission fails -->
<div *can="{ roles: ['admin'] }; else notAdmin">
  <p>Admin content here</p>
</div>
<ng-template #notAdmin>
  <p>You don't have admin access</p>
</ng-template>

<!-- Inverse - show when user DOESN'T have permission -->
<div *cannot="{ roles: ['admin'] }">
  <p>Regular user content</p>
</div>
```

### Route Protection

#### Auth Guard (requires authentication)

```typescript
import { Routes } from '@angular/router';
import { authGuard } from '@labyrinth/ng-admin-core';

export const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard] // Only authenticated users
  }
];
```

#### Guest Guard (unauthenticated only)

```typescript
import { guestGuard } from '@labyrinth/ng-admin-core';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard] // Only unauthenticated users
  }
];
```

#### Role Guard (role/permission-based)

```typescript
import { roleGuard, roleGuardWithData } from '@labyrinth/ng-admin-core';

export const routes: Routes = [
  // Using role guard factory
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [roleGuard(['admin', 'superadmin'])]
  },

  // Using role guard with route data
  {
    path: 'users',
    component: UsersComponent,
    canActivate: [roleGuardWithData],
    data: {
      roles: ['admin', 'manager'],
      permissions: ['users:read'],
      requireAll: false // ANY of the above
    }
  },

  // Require specific permissions
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [roleGuard(undefined, ['settings:manage'])]
  }
];
```

### OAuth Integration

#### Google OAuth Example

```typescript
import { Component, inject } from '@angular/core';
import { AuthService } from '@labyrinth/ng-admin-core';

@Component({
  selector: 'app-login',
  template: `
    <button (click)="loginWithGoogle()" mat-raised-button>
      <img src="google-icon.svg" alt="Google" />
      Sign in with Google
    </button>
  `
})
export class LoginComponent {
  authService = inject(AuthService);

  loginWithGoogle() {
    // Get OAuth URL from backend
    const oauthUrl = this.authService.getOAuthUrl('google');

    // Redirect to OAuth provider
    window.location.href = oauthUrl;
  }
}

// OAuth callback component
@Component({
  selector: 'app-oauth-callback',
  template: `<p>Authenticating...</p>`
})
export class OAuthCallbackComponent {
  authService = inject(AuthService);

  ngOnInit() {
    // Handle OAuth callback
    this.authService.handleOAuthCallback().subscribe({
      next: () => {
        // Successfully authenticated, router will navigate to afterLogin route
      },
      error: (err) => {
        console.error('OAuth authentication failed', err);
        // Handle error
      }
    });
  }
}
```

---

## Documentation

### 📚 Complete Documentation

- **[API Reference](./API_REFERENCE.md)** - Complete API documentation with all services, guards, directives, pipes, and utilities
- **[Contributing Guide](./CONTRIBUTING.md)** - How to contribute to the project
- **[Changelog](./CHANGELOG.md)** - Version history and release notes

### Quick Reference

**Core Services:**
- `AuthService` - Authentication management
- `PermissionService` - Permission and role checking
- `BaseApiService` - Base class for API services with CRUD operations
- `DialogService` - Dialog and confirmation prompts
- `NotificationService` - Toast notifications
- `BreakpointService` - Responsive breakpoint detection

**Guards:**
- `authGuard` - Protect routes (requires authentication)
- `guestGuard` - Guest-only routes (unauthenticated)
- `roleGuard` - Role/permission-based route protection

**Directives:**
- `*can` - Conditional rendering based on permissions
- `*cannot` - Inverse of `*can`

**Interceptors:**
- `authInterceptor` - Auto-inject auth token and handle 401 responses
- `errorInterceptor` - Global HTTP error handling

---

## Examples

### Complete Auth Flow

```typescript
// 1. Setup (app.config.ts)
export const appConfig: ApplicationConfig = {
  providers: [
    provideAdminCore({ apiBaseUrl: 'https://api.example.com' }),
    provideAuth({
      token: { storage: 'memory' },
      session: { inactivityTimeout: 30 * 60 * 1000 }
    }),
    provideHttpClient(withInterceptors([authInterceptor]))
  ]
};

// 2. Login Component
@Component({
  template: `
    <form (ngSubmit)="login()">
      <input [(ngModel)]="email" type="email" />
      <input [(ngModel)]="password" type="password" />
      <button type="submit">Login</button>
    </form>
  `
})
export class LoginComponent {
  authService = inject(AuthService);
  email = '';
  password = '';

  login() {
    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: () => console.log('Logged in!'),
      error: (err) => console.error('Login failed', err)
    });
  }
}

// 3. Protected Route
export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [roleGuard(['admin'])] }
];

// 4. Conditional Rendering
@Component({
  template: `
    <div *can="{ roles: ['admin'] }">
      <button (click)="deleteUser()">Delete</button>
    </div>

    <div *cannot="{ roles: ['admin'] }">
      <p>You don't have permission</p>
    </div>
  `
})
export class UserListComponent {
  deleteUser() { /* ... */ }
}
```

### Working with Backend Package

This library is designed to work seamlessly with your backend authentication package:

```typescript
// Backend endpoints expected:
// POST /auth/login - Login with credentials
// POST /auth/register - Register new user
// POST /auth/logout - Logout user
// POST /auth/refresh - Refresh access token
// GET /auth/me - Get current user info
// GET /auth/oauth/google - Google OAuth initiation
// GET /auth/oauth/callback - OAuth callback handler

// The library automatically:
// 1. Sends credentials with requests (withCredentials: true)
// 2. Handles JWT tokens (stores in memory/localStorage/sessionStorage)
// 3. Auto-refreshes tokens before expiry
// 4. Injects Authorization header in requests
// 5. Handles 401 responses with token refresh retry
// 6. Manages user session and permissions
```

---

## Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md) before submitting a PR.

## License

MIT © Labyrinth Team

---

## Roadmap

- [ ] Session service for managing active sessions
- [ ] 2FA/MFA support
- [ ] Password reset flow
- [ ] Email verification flow
- [ ] Advanced permission system (attribute-based access control)
- [ ] Audit logging for auth events
- [ ] Rate limiting helpers

---

**Built with ❤️ for Angular developers**
