# API Reference

Complete API documentation for `@labyrinth/ng-admin-core`.

## Table of Contents

- [Configuration](#configuration)
- [Services](#services)
- [Guards](#guards)
- [Interceptors](#interceptors)
- [Directives](#directives)
- [Components](#components)
- [Pipes](#pipes)
- [Validators](#validators)
- [Utilities](#utilities)
- [Schemas](#schemas)
- [Interfaces](#interfaces)

---

## Configuration

### provideAdminCore

Configure the core library.

```typescript
function provideAdminCore(config: AdminCoreConfig): EnvironmentProviders
```

**Parameters:**
- `config.apiBaseUrl` (string, required) - Base URL for API requests
- `config.authConfig?.tokenKey` (string, optional) - Storage key for auth token
- `config.authConfig?.loginRoute` (string, optional) - Login redirect route
- `config.authConfig?.unauthorizedRoute` (string, optional) - Unauthorized redirect route
- `config.validationMessages` (Record<string, string>, optional) - Custom validation messages

**Example:**

```typescript
provideAdminCore({
  apiBaseUrl: 'https://api.example.com'
})
```

### provideAuth

Configure authentication module.

```typescript
function provideAuth(config?: Partial<AuthConfig>): EnvironmentProviders
```

**Parameters:**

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
      facebook?: string;
      [provider: string]: string;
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
    withCredentials?: boolean;
    skipAuthEndpoints?: string[];
  };
}
```

**Example:**

```typescript
provideAuth({
  token: {
    storage: 'localStorage'
  },
  session: {
    inactivityTimeout: 30 * 60 * 1000, // 30 minutes
    refreshBeforeExpiry: 2 * 60 * 1000  // 2 minutes
  },
  routes: {
    afterLogin: '/dashboard',
    afterLogout: '/login'
  }
})
```

---

## Services

### AuthService

Core authentication service managing user authentication state.

```typescript
@Injectable({ providedIn: 'root' })
class AuthService
```

**Signals:**
- `user: Signal<AuthUser | null>` - Current authenticated user
- `isAuthenticated: Signal<boolean>` - Authentication status
- `loading: Signal<boolean>` - Loading state
- `authError: Signal<string | null>` - Last error message

**Methods:**

#### initialize()

Initialize authentication on app startup.

```typescript
initialize(): Promise<void>
```

#### login()

Authenticate user with credentials.

```typescript
login(credentials: LoginRequest): Observable<AuthResponse>
```

**Example:**

```typescript
authService.login({
  email: 'user@example.com',
  password: 'password123'
}).subscribe();
```

#### register()

Register new user.

```typescript
register(userData: RegisterRequest): Observable<AuthResponse>
```

#### logout()

Log out current user.

```typescript
logout(): Observable<void>
```

#### refreshToken()

Refresh access token.

```typescript
refreshToken(): Observable<AuthResponse>
```

#### getAccessToken()

Get current access token.

```typescript
getAccessToken(): string | null
```

#### OAuth Methods

```typescript
getOAuthUrl(provider: string): string
handleOAuthCallback(): Observable<AuthResponse>
```

#### Permission Check Methods

```typescript
hasRole(role: string): boolean
hasAnyRole(roles: string[]): boolean
hasAllRoles(roles: string[]): boolean
```

---

### PermissionService

Manage role-based and permission-based access control.

```typescript
@Injectable({ providedIn: 'root' })
class PermissionService
```

**Signals:**
- `userRoles: Signal<string[]>` - User's role names
- `userPermissions: Signal<Permission[]>` - User's permissions

**Methods:**

#### hasPermission()

Check if user has specific permission.

```typescript
hasPermission(permission: string): boolean
```

#### hasAnyPermission()

Check if user has any of the specified permissions.

```typescript
hasAnyPermission(permissions: string[]): boolean
```

#### hasAllPermissions()

Check if user has all specified permissions.

```typescript
hasAllPermissions(permissions: string[]): boolean
```

#### hasResourcePermission()

Check resource-specific permission.

```typescript
hasResourcePermission(resource: string, action: string): boolean
```

**Example:**

```typescript
if (permissionService.hasResourcePermission('users', 'delete')) {
  // Allow delete
}
```

#### hasRole()

Check if user has specific role.

```typescript
hasRole(role: string): boolean
```

#### isAdmin()

Check if user is admin (admin, administrator, or superadmin).

```typescript
isAdmin(): boolean
```

#### can()

Combined permission/role check.

```typescript
can(
  requirements: { roles?: string[], permissions?: string[] },
  options?: { requireAll?: boolean }
): boolean
```

**Example:**

```typescript
// User needs admin role OR users:delete permission
if (permissionService.can({
  roles: ['admin'],
  permissions: ['users:delete']
})) {
  // Allow
}

// User needs admin role AND users:delete permission
if (permissionService.can({
  roles: ['admin'],
  permissions: ['users:delete']
}, { requireAll: true })) {
  // Allow
}
```

---

### BaseApiService

Abstract base class for API services with CRUD operations.

```typescript
abstract class BaseApiService<T, ID = number>
```

**Generic Parameters:**
- `T` - Entity type
- `ID` - Entity identifier type

**Methods:**

#### getAll()

Get paginated list of entities.

```typescript
getAll(query?: ListQuery): Observable<ListResponse<T>>
```

#### getById()

Get single entity by ID.

```typescript
getById(id: ID): Observable<T>
```

#### create()

Create new entity.

```typescript
create(data: Partial<T>): Observable<T>
```

#### update()

Update entity.

```typescript
update(id: ID, data: Partial<T>): Observable<T>
```

#### delete()

Delete entity.

```typescript
delete(id: ID): Observable<void>
```

**Usage:**

```typescript
@Injectable({ providedIn: 'root' })
export class UserService extends BaseApiService<User, number> {
  protected resourcePath = 'users';
}
```

---

### BreakpointService

Responsive breakpoint detection service.

```typescript
@Injectable({ providedIn: 'root' })
class BreakpointService
```

**Signals:**
- `screenSize: Signal<'mobile' | 'tablet' | 'desktop'>` - Current screen size
- `isMobile: Signal<boolean>` - Is mobile screen
- `isTablet: Signal<boolean>` - Is tablet screen
- `isDesktop: Signal<boolean>` - Is desktop screen
- `isSmallScreen: Signal<boolean>` - Is mobile or tablet

**Methods:**

```typescript
matches(breakpoint: string): boolean
matchesAny(breakpoints: string[]): boolean
```

**Example:**

```typescript
if (breakpointService.isMobile()) {
  // Mobile layout
}
```

---

### DialogService

Modal dialogs and confirmations using SweetAlert2.

```typescript
@Injectable({ providedIn: 'root' })
class DialogService
```

**Methods:**

#### confirm()

Show confirmation dialog.

```typescript
confirm(options: ConfirmOptions): Promise<boolean>

interface ConfirmOptions {
  title: string;
  text?: string;
  icon?: 'warning' | 'error' | 'success' | 'info' | 'question';
  confirmButtonText?: string;
  cancelButtonText?: string;
}
```

**Example:**

```typescript
const confirmed = await dialogService.confirm({
  title: 'Delete User?',
  text: 'This action cannot be undone',
  icon: 'warning'
});

if (confirmed) {
  // Delete user
}
```

#### success()

Show success message.

```typescript
success(title: string, text?: string, timer?: number): Promise<void>
```

#### error()

Show error message.

```typescript
error(title: string, text?: string): Promise<void>
```

---

### NotificationService

Toast notifications using Material Snackbar.

```typescript
@Injectable({ providedIn: 'root' })
class NotificationService
```

**Methods:**

```typescript
success(message: string, action?: string, duration?: number): void
error(message: string, action?: string, duration?: number): void
info(message: string, action?: string, duration?: number): void
warning(message: string, action?: string, duration?: number): void
custom(message: string, action?: string, config?: MatSnackBarConfig): void
dismiss(): void
```

**Example:**

```typescript
notificationService.success('User created successfully');
notificationService.error('Failed to save changes');
```

---

### ValidationMessageService

Extract validation error messages from form controls.

```typescript
@Injectable({ providedIn: 'root' })
class ValidationMessageService
```

**Methods:**

```typescript
getErrorMessage(control: AbstractControl | null): string
hasError(control: AbstractControl | null): boolean
getAllErrors(control: AbstractControl | null): string[]
hasSpecificError(control: AbstractControl | null, errorKey: string): boolean
```

**Example:**

```typescript
<mat-error>
  {{ validationService.getErrorMessage(emailControl) }}
</mat-error>
```

---

## Guards

### authGuard

Protect routes requiring authentication.

```typescript
const authGuard: CanActivateFn
```

**Usage:**

```typescript
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [authGuard]
}
```

---

### guestGuard

Protect routes for unauthenticated users only.

```typescript
const guestGuard: CanActivateFn
```

**Usage:**

```typescript
{
  path: 'login',
  component: LoginComponent,
  canActivate: [guestGuard]
}
```

---

### roleGuard

Factory function for role-based route protection.

```typescript
function roleGuard(
  roles?: string[],
  permissions?: string[],
  requireAll?: boolean
): CanActivateFn
```

**Usage:**

```typescript
{
  path: 'admin',
  component: AdminComponent,
  canActivate: [roleGuard(['admin', 'superadmin'])]
}
```

---

### roleGuardWithData

Role guard reading requirements from route data.

```typescript
const roleGuardWithData: CanActivateFn
```

**Usage:**

```typescript
{
  path: 'users',
  component: UsersComponent,
  canActivate: [roleGuardWithData],
  data: {
    roles: ['admin'],
    permissions: ['users:read'],
    requireAll: false
  }
}
```

---

## Interceptors

### authInterceptor

Automatically add Authorization header and handle token refresh.

```typescript
const authInterceptor: HttpInterceptorFn
```

**Usage:**

```typescript
provideHttpClient(
  withInterceptors([authInterceptor])
)
```

---

### errorInterceptor

Global HTTP error handler.

```typescript
const errorInterceptor: HttpInterceptorFn
```

**Features:**
- Centralized error handling
- Automatic notifications
- Handles 401, 403, 404, 422, 429, 5xx errors

**Usage:**

```typescript
provideHttpClient(
  withInterceptors([errorInterceptor])
)
```

---

## Directives

### *can

Conditionally render content based on permissions.

```typescript
@Directive({ selector: '[can]' })
class CanDirective
```

**Inputs:**
- `can: { roles?: string[], permissions?: string[], requireAll?: boolean }`
- `canElse: TemplateRef<any>`

**Usage:**

```html
<button *can="{ roles: ['admin'] }">Delete</button>

<div *can="{ permissions: ['users:edit'] }; else notAllowed">
  Edit content
</div>

<ng-template #notAllowed>
  Not allowed
</ng-template>
```

---

### *cannot

Inverse of `*can` directive.

```typescript
@Directive({ selector: '[cannot]' })
class CannotDirective
```

**Usage:**

```html
<div *cannot="{ roles: ['admin'] }">
  Regular user content
</div>
```

---

## Components

### BaseListComponent

Abstract base for list pages with pagination and CRUD.

```typescript
abstract class BaseListComponent<T, ID = number>
```

**Required Properties:**
- `apiService: BaseApiService<T, ID>`
- `baseRoute: string`
- `itemName: string`

**Signals:**
- `items: Signal<T[]>`
- `total: Signal<number>`
- `loading: Signal<boolean>`
- `error: Signal<string>`
- `hasNextPage: Signal<boolean>`
- `hasPreviousPage: Signal<boolean>`

**Methods:**

```typescript
loadItems(): void
create(): void
edit(id: ID): void
view(id: ID): void
delete(id: ID): Promise<void>
nextPage(): void
previousPage(): void
goToPage(page: number): void
changePageSize(pageSize: number): void
refresh(): void
```

**Usage:**

```typescript
@Component({
  selector: 'app-users',
  templateUrl: './users.component.html'
})
export class UsersComponent extends BaseListComponent<User, number> {
  apiService = inject(UserService);
  baseRoute = '/users';
  itemName = 'user';
}
```

---

### SkeletonLoader

Loading skeleton placeholder.

```typescript
@Component({ selector: 'app-skeleton-loader' })
class SkeletonLoader
```

**Inputs:**
- `rows: number` (default: 3)
- `columns: number` (default: 4)
- `type: 'table' | 'card' | 'list'` (default: 'table')
- `height: number` (default: 48)

**Usage:**

```html
<app-skeleton-loader [rows]="5" [columns]="4" type="table" />
```

---

### EmptyState

Display when no data available.

```typescript
@Component({ selector: 'app-empty-state' })
class EmptyState
```

**Inputs:**
- `icon: string` (default: 'inbox')
- `title: string` (default: 'No data available')
- `message: string`
- `actionText: string`
- `size: 'small' | 'medium' | 'large'` (default: 'medium')

**Outputs:**
- `action: OutputEmitterRef<void>`

**Usage:**

```html
<app-empty-state
  icon="people"
  title="No users found"
  message="Get started by creating your first user"
  actionText="Create User"
  (action)="createUser()"
/>
```

---

## Pipes

### dateFormat

Format dates with various formats.

```typescript
@Pipe({ name: 'dateFormat' })
class DateFormatPipe
```

**Usage:**

```html
{{ user.createdAt | dateFormat }}
{{ user.createdAt | dateFormat:'full' }}
{{ user.updatedAt | dateFormat:'relative' }}
```

**Formats:**
- `'short'` - MM/DD/YYYY
- `'medium'` - MMM D, YYYY (default)
- `'long'` - MMM D, YYYY HH:mm
- `'full'` - MMMM D, YYYY HH:mm:ss
- `'relative'` - "2h ago", "in 3 days"

---

### truncate

Truncate long strings.

```typescript
@Pipe({ name: 'truncate' })
class TruncatePipe
```

**Usage:**

```html
{{ longText | truncate }}
{{ longText | truncate:100 }}
{{ longText | truncate:50:'…' }}
```

---

### initials

Extract initials from names.

```typescript
@Pipe({ name: 'initials' })
class InitialsPipe
```

**Usage:**

```html
{{ user.displayName | initials }}
{{ user.fullName | initials:3 }}
```

---

### safeHtml

Sanitize HTML content.

```typescript
@Pipe({ name: 'safeHtml' })
class SafeHtmlPipe
```

**Usage:**

```html
<div [innerHTML]="htmlContent | safeHtml"></div>
```

**Warning:** Only use with trusted content.

---

### pluralize

Pluralize words based on count.

```typescript
@Pipe({ name: 'pluralize' })
class PluralizePipe
```

**Usage:**

```html
{{ users.length | pluralize:'user' }}
{{ items.length | pluralize:'item':'items' }}
{{ count | pluralize:'child':'children' }}
```

---

## Validators

### ZodValidators

Bridge between Zod schemas and Angular forms.

```typescript
class ZodValidators
```

**Static Methods:**

#### fromZod()

Create field-level validator from Zod schema.

```typescript
static fromZod(schema: ZodSchema): ValidatorFn
```

**Example:**

```typescript
const passwordSchema = z.string().min(8);
const passwordControl = new FormControl('', ZodValidators.fromZod(passwordSchema));
```

#### formGroup()

Create form-level validator.

```typescript
static formGroup(schema: ZodSchema): ValidatorFn
```

#### validate()

Standalone validation.

```typescript
static validate<T>(schema: ZodSchema<T>, data: unknown): ValidationResult
```

---

## Utilities

### Date Utilities

```typescript
// Date formatting
formatDate(date: Date | string, locale?: string, options?: object): string
formatDateTime(date: Date | string, locale?: string, options?: object): string
getRelativeTime(date: Date | string, baseDate?: Date): string

// Date checks
isToday(date: Date | string): boolean
isPast(date: Date | string): boolean
isFuture(date: Date | string): boolean

// Date manipulation
addDays(date: Date, days: number): Date
startOfDay(date: Date): Date
endOfDay(date: Date): Date
```

### JWT Utilities

```typescript
decodeJwt<T>(token: string): T | null
isJwtExpired(token: string): boolean
getJwtExpiration(token: string): Date | null
getJwtTimeRemaining(token: string): number | null
getJwtClaim<T>(token: string, claim: string): T | null
isValidJwtFormat(token: string): boolean
```

### String Utilities

```typescript
// Case conversion
capitalize(str: string): string
titleCase(str: string): string
kebabCase(str: string): string
camelCase(str: string): string
snakeCase(str: string): string

// String manipulation
truncate(str: string, maxLength?: number, suffix?: string): string
stripHtml(str: string): string
escapeHtml(str: string): string
getInitials(name: string, maxInitials?: number): string

// Validation
isValidEmail(email: string): boolean
isValidUrl(url: string): boolean

// Utilities
randomString(length?: number, characters?: string): string
pluralize(count: number, singular: string, plural?: string): string
```

### Form Utilities

```typescript
markFormGroupTouched(formGroup: FormGroup): void
resetFormGroup(formGroup: FormGroup): void
getFormErrors(formGroup: FormGroup): Record<string, string[]>
getErrorMessage(errorKey: string, errorValue: any): string
hasError(control: AbstractControl, errorKey: string): boolean
getControlError(control: AbstractControl): string
mustMatch(controlName: string, matchingControlName: string): ValidatorFn
isFormValid(formGroup: FormGroup): boolean
getFormValues<T>(formGroup: FormGroup): Partial<T>
```

---

## Schemas

### Auth Schemas

```typescript
const loginSchema: ZodObject
const registerSchema: ZodObject

type LoginInput = z.infer<typeof loginSchema>
type RegisterInput = z.infer<typeof registerSchema>
```

### User Schemas

```typescript
const userFormSchema: ZodObject
const userCreateSchema: ZodObject
const userEditSchema: ZodObject

type UserFormInput = z.infer<typeof userFormSchema>
type UserCreateInput = z.infer<typeof userCreateSchema>
type UserEditInput = z.infer<typeof userEditSchema>
```

### Role Schemas

```typescript
const roleFormSchema: ZodObject

type RoleFormInput = z.infer<typeof roleFormSchema>
```

---

## Interfaces

### ListQuery

```typescript
interface ListQuery {
  skip?: number;
  take?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}
```

### ListResponse

```typescript
interface ListResponse<T> {
  data: T[];
  total: number;
}
```

### AuthUser

```typescript
interface AuthUser {
  id: string;
  email: string;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  isActive: boolean;
  roles?: Role[];
  permissions?: Permission[];
}
```

### Role

```typescript
interface Role {
  id: number;
  name: string;
  description?: string;
  isActive?: boolean;
  permissions?: Permission[];
}
```

### Permission

```typescript
interface Permission {
  id: string | number;
  name: string;
  resource?: string;
  action?: string;
  description?: string;
}
```

### AuthResponse

```typescript
interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
  expiresIn?: number;
}
```

### LoginRequest

```typescript
interface LoginRequest {
  email: string;
  password: string;
}
```

### RegisterRequest

```typescript
interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword?: string;
  [key: string]: any;
}
```

---

For more examples and guides, see the [README](./README.md).
