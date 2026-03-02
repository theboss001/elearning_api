# GitHub Configuration

This directory contains GitHub-specific configuration files for the E-Learning API project.

## Contents

### Workflows
- **code-quality.yml** - CI/CD pipeline for code quality and security checks

### Documentation
- **BRANCHING_STRATEGY.md** - Complete branching strategy and workflow guidelines
- **CI_CD.md** - CI/CD pipeline documentation and troubleshooting
- **CODEOWNERS** - Automatic code review assignments
- **pull_request_template.md** - Standard PR template

## Quick Links

### For Developers
- [Branching Strategy](./BRANCHING_STRATEGY.md) - How to create branches and PRs
- [PR Template](./pull_request_template.md) - What to include in your PRs

### For Maintainers
- [CI/CD Documentation](./CI_CD.md) - Understanding the pipeline
- [Code Owners](./CODEOWNERS) - Review assignments

## Workflow Summary

```
feature/xxx → tests → staging → main
```

### Branch Access
- **tests**: All developers can merge
- **staging**: Lead developers and admins only
- **main**: Admins only

### Required Checks
All PRs must pass:
- Linting (ESLint)
- Formatting (Prettier)
- Type checking (TypeScript)
- Security audit (npm audit)
- Dependency review (PRs only)
- CodeQL analysis

## Getting Started

1. Read the [Branching Strategy](./BRANCHING_STRATEGY.md)
2. Create your feature branch from `tests`
3. Make your changes
4. Run checks locally:
   ```bash
   npm run lint
   npm run format
   npx tsc --noEmit
   ```
5. Push and create a PR using the template
6. Wait for reviews and CI/CD checks
7. Merge after approval

## Support

For questions about:
- **Branching**: See [BRANCHING_STRATEGY.md](./BRANCHING_STRATEGY.md)
- **CI/CD**: See [CI_CD.md](./CI_CD.md)
- **Issues**: Contact team lead or admin

---

**Last updated**: March 2026
