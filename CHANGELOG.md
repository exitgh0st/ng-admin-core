# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial library setup
- Core services (BaseApiService, DialogService, NotificationService, ValidationMessageService, BreakpointService)
- Guards (AuthGuard, GuestGuard, RoleGuard)
- Interceptors (authInterceptor, errorInterceptor)
- Validators (ZodValidators with Angular Forms integration)
- Utility functions (JWT, date, string, form)
- Custom pipes (date-format, truncate, initials, safe-html, pluralize)
- Shared components (BaseListComponent, SkeletonLoader, EmptyState)
- TypeScript interfaces (ListResponse, ListQuery)
- Material Design theme and overrides
- Configuration system (provideAdminCore)

## [1.0.0-beta.1] - 2025-11-26

### Added
- Initial beta release
- Complete library structure
- Build configuration

[Unreleased]: https://github.com/labyrinth/ng-admin-core/compare/v1.0.0-beta.1...HEAD
[1.0.0-beta.1]: https://github.com/labyrinth/ng-admin-core/releases/tag/v1.0.0-beta.1
