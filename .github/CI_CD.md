# CI/CD Pipeline

## Overview

This project uses GitHub Actions for continuous integration focused on code quality and security checks.

## Workflow: Code Quality & Security

**File**: `.github/workflows/code-quality.yml`

**Triggers:**
- Push to: `main`, `staging`, `tests`
- Pull requests to: `main`, `staging`, `tests`

---

## Jobs

### 1. Linting
**Purpose**: Verify code quality with ESLint

**Checks:**
- Syntax errors
- Code convention compliance
- Best practices
- Potential performance issues

**Command**: `npm run lint`

**Failure criteria:**
- ESLint errors
- Code style violations
- Unused variables
- Dead code

---

### 2. Code Formatting
**Purpose**: Verify code formatting with Prettier

**Checks:**
- Consistent indentation
- Quote style
- Semicolons
- Line breaks

**Command**: `npm run format -- --check`

**Failure criteria:**
- Inconsistent formatting
- Missing formatting rules

---

### 3. Type Checking
**Purpose**: Verify TypeScript types

**Checks:**
- Type compatibility
- Missing properties
- Null/undefined errors
- Interface usage

**Command**: `npx tsc --noEmit`

**Failure criteria:**
- Type errors
- Missing type definitions
- Incompatible types

---

### 4. Security Audit
**Purpose**: Scan npm dependencies for vulnerabilities

**Checks:**
- Known vulnerabilities (CVE)
- Outdated packages with security issues
- Malicious dependencies

**Commands:**
- `npm audit --audit-level=moderate` (all dependencies)
- `npm audit --production --audit-level=high` (production only)

**Failure criteria:**
- High severity vulnerabilities in production
- Critical vulnerabilities

---

### 5. Dependency Review
**Status**: **Disabled** (requires GitHub Advanced Security for private repositories)

**Purpose**: Analyze dependency changes in PRs

**Checks:**
- New vulnerable dependencies
- Incompatible licenses
- Updates to insecure versions

**Note**: This feature requires GitHub Advanced Security which is a paid feature for private repositories. To enable it, upgrade your GitHub plan and enable it in repository settings.

---

### 6. CodeQL Analysis
**Status**: **Disabled** (requires GitHub Advanced Security for private repositories)

**Purpose**: Advanced static code analysis

**Checks:**
- SQL injection
- Cross-Site Scripting (XSS)
- Insecure crypto usage
- Path traversal
- Command injection
- Business logic vulnerabilities

**Note**: This feature requires GitHub Advanced Security which is a paid feature for private repositories. To enable it, upgrade your GitHub plan and enable it in repository settings.

---

### 7. Summary
**Purpose**: Aggregate results from all jobs

**Features:**
- Creates summary table with status
- Fails workflow if critical checks fail
- Provides clear feedback

**Critical checks** (workflow fails if these fail):
- Linting
- Formatting
- Type checking

**Warning checks** (workflow continues):
- Security audit

---

## Workflow Execution

```
┌─────────────────────────────────────┐
│  Trigger (Push or PR)               │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Parallel Execution:                │
│  1. Lint                            │
│  2. Format                          │
│  3. Type Check                      │
│  4. Security Audit                  │
│  5. Dependency Review (PR only)     │
│  6. CodeQL Analysis                 │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Summary & Report                   │
│  Pass or Fail                       │
└─────────────────────────────────────┘
```

---

## Local Execution

Before pushing, run checks locally:

```bash
# Linting
npm run lint

# Formatting
npm run format

# Type checking
npx tsc --noEmit

# Security audit
npm audit --audit-level=moderate
```

---

## Troubleshooting

### Linting Errors
```bash
# Auto-fix issues
npm run lint

# Check specific file
npx eslint src/path/to/file.ts
```

### Formatting Errors
```bash
# Auto-format
npm run format

# Check specific file
npx prettier --write src/path/to/file.ts
```

### Type Errors
```bash
# Check types
npx tsc --noEmit

# Check specific file
npx tsc --noEmit src/path/to/file.ts
```

### Security Vulnerabilities
```bash
# View details
npm audit

# Auto-fix (use with caution)
npm audit fix

# Update specific package
npm update package-name
```

---

## Status Badges

Add to README.md:

```markdown
![Code Quality](https://github.com/digitdor/elearning_api/workflows/Code%20Quality%20&%20Security/badge.svg)
```

---

## Configuration

### Required Secrets
None required for basic workflow.

### Optional Configuration

**Customize severity levels** in `.github/workflows/code-quality.yml`:

```yaml
# Security audit
- name: Run npm audit
  run: npm audit --audit-level=high  # Change to: low, moderate, high, critical
```

**Customize dependency review** in `.github/workflows/code-quality.yml`:

```yaml
- name: Dependency Review
  uses: actions/dependency-review-action@v4
  with:
    fail-on-severity: high  # Change to: low, moderate, high, critical
```

---

## Best Practices

1. **Run checks locally** before pushing
2. **Fix issues immediately** rather than accumulating technical debt
3. **Review security alerts** promptly
4. **Keep dependencies updated** regularly
5. **Don't bypass checks** unless absolutely necessary
6. **Document exceptions** when checks are skipped

---

## Maintenance

### Update Actions Versions

Regularly update GitHub Actions versions:

```yaml
# Check for updates
- uses: actions/checkout@v4  # Update to latest
- uses: actions/setup-node@v4  # Update to latest
- uses: github/codeql-action/init@v3  # Update to latest
```

### Review and Update Rules

Periodically review:
- ESLint rules
- Prettier configuration
- TypeScript compiler options
- Security audit thresholds

---

## Support

For issues with CI/CD:
1. Check workflow logs in GitHub Actions tab
2. Review error messages
3. Run checks locally to reproduce
4. Contact team lead if needed

---

**Last updated**: March 2026
