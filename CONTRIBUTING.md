# Contributing to @labyrinth/ng-admin-core

Thank you for your interest in contributing to @labyrinth/ng-admin-core! We welcome contributions from the community.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git

### Setting Up Development Environment

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/ng-admin-core.git
   cd ng-admin-core
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Build the library:
   ```bash
   npm run build
   ```

## Development Workflow

### Building

Build the library once:
```bash
npm run build
```

Build and watch for changes:
```bash
npm run build:watch
```

### Code Style

- Use TypeScript for all code
- Follow Angular style guide
- Use strict typing (no `any` types unless absolutely necessary)
- Write clear, descriptive variable and function names
- Add JSDoc comments for public APIs

### Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

Example:
```
feat: add role-based access control directive
fix: correct token refresh timing issue
docs: update authentication examples
```

### Pull Request Process

1. Create a new branch from `master`:
   ```bash
   git checkout -b feat/your-feature-name
   ```

2. Make your changes and commit them with clear messages

3. Push to your fork:
   ```bash
   git push origin feat/your-feature-name
   ```

4. Open a Pull Request against the `master` branch

5. Ensure your PR:
   - Has a clear title and description
   - References any related issues
   - Passes all checks
   - Updates documentation if needed
   - Adds tests for new features

## Code Organization

```
src/
├── lib/
│   ├── auth/          # Authentication & authorization
│   ├── core/          # Core services, guards, interceptors
│   ├── components/    # Shared components
│   ├── pipes/         # Custom pipes
│   └── interfaces/    # TypeScript interfaces
└── public-api.ts      # Public API exports
```

## Adding New Features

When adding new features:

1. **Services**: Add to `src/lib/core/services/` or `src/lib/auth/services/`
2. **Components**: Add to `src/lib/components/`
3. **Guards**: Add to `src/lib/core/guards/`
4. **Pipes**: Add to `src/lib/pipes/`
5. **Directives**: Add to `src/lib/auth/directives/`

Remember to:
- Export from the appropriate `index.ts` file
- Add to `public-api.ts` if it should be public
- Update the README with usage examples
- Add JSDoc comments
- Consider backward compatibility

## Reporting Issues

- Use the GitHub issue tracker
- Clearly describe the issue, including steps to reproduce
- Include Angular version, library version, and browser information
- Provide code examples or screenshots if applicable

## Feature Requests

We welcome feature requests! Please:
- Check if the feature already exists or has been requested
- Clearly describe the use case and benefits
- Provide examples of how it would be used

## Questions

For questions about using the library:
- Check the README and documentation first
- Search existing GitHub issues
- Open a new issue with the `question` label

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Code of Conduct

Be respectful and inclusive. We're all here to build something great together.
