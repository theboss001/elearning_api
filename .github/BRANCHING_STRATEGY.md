# Branching Strategy

## Overview

This project uses a three-tier branching strategy to ensure code quality and security in production.

```
Developer Branches → tests → staging → main (production)
```

---

## Main Branches

### 1. `main` (Production)
- **Environment**: Production
- **Protection**: Maximum
- **Merge authorized**: Admins only
- **Source**: Only from `staging`
- **Deployment**: Automatic to production

**Protection rules:**
- Require PR
- Require 2 approvals (including at least 1 admin)
- Require all status checks to pass
- Require conversation resolution
- Require linear history
- Restrict push to admins only

---

### 2. `staging` (Pre-production)
- **Environment**: Staging (identical to production)
- **Protection**: High
- **Merge authorized**: Lead developers + Admins
- **Source**: Only from `tests`
- **Deployment**: Automatic to staging

**Protection rules:**
- Require PR
- Require 1 approval (lead dev or admin)
- Require all status checks to pass
- Require linear history
- Restrict to lead developers and admins

**Purpose:**
- Final validation before production
- Performance and load testing
- Business validation by stakeholders

---

### 3. `tests` (Validation)
- **Environment**: Test/QA
- **Protection**: Moderate
- **Merge authorized**: All developers
- **Source**: Feature branches, bugfix branches
- **Deployment**: Automatic to test environment

**Protection rules:**
- Require PR
- Require 1 approval
- Require all status checks to pass
- Dismiss stale reviews

**Purpose:**
- Quick feature validation
- Integration testing
- Early bug detection

---

## Development Workflow

### Step 1: Create a Feature Branch

```bash
# From tests
git checkout tests
git pull origin tests
git checkout -b feature/feature-name
```

**Naming convention:**
- `feature/` - New features
- `bugfix/` - Bug fixes
- `hotfix/` - Urgent fixes
- `refactor/` - Refactoring
- `docs/` - Documentation

---

### Step 2: Develop and Commit

```bash
# Development
git add .
git commit -m "feat: feature description"

# Push
git push origin feature/feature-name
```

**Commit convention (Conventional Commits):**
- `feat:` - New feature
- `fix:` - Bug fix
- `refactor:` - Refactoring
- `docs:` - Documentation
- `test:` - Tests
- `chore:` - Maintenance tasks

---

### Step 3: Open a PR to `tests`

1. Open a PR on GitHub: `feature/xxx` → `tests`
2. CI/CD workflow runs automatically
3. Request review from a colleague
4. Fix issues if necessary
5. Once approved and checks pass → Merge

**Automatic checks:**
- Linting (ESLint)
- Formatting (Prettier)
- Type checking (TypeScript)
- Security audit (npm audit)
- Dependency review
- CodeQL analysis

---

### Step 4: Promotion to `staging`

**Responsible**: Lead Developer or Admin

```bash
# Create a PR tests → staging
git checkout staging
git pull origin staging
git checkout -b promote/tests-to-staging
git merge tests
git push origin promote/tests-to-staging
```

Or via GitHub:
1. Open a PR: `tests` → `staging`
2. Title: `chore: promote tests to staging - [date]`
3. Description: List of included features/fixes
4. Review by lead dev or admin
5. Merge after validation

---

### Step 5: Production Deployment

**Responsible**: Admin only

```bash
# Create a PR staging → main
git checkout main
git pull origin main
git checkout -b release/v1.x.x
git merge staging
git push origin release/v1.x.x
```

Or via GitHub:
1. Open a PR: `staging` → `main`
2. Title: `release: v1.x.x - [description]`
3. Detailed release description
4. Review by 2 people (including 1 admin)
5. Merge after complete validation

**Post-merge:**
- Create version tag: `git tag v1.x.x`
- Create GitHub Release with changelog
- Notify team of deployment

---

## Hotfix (Urgent Fix)

For critical production bugs:

```bash
# From main
git checkout main
git pull origin main
git checkout -b hotfix/bug-description

# Fix + commit
git add .
git commit -m "hotfix: fix description"

# PR directly to main (exception)
git push origin hotfix/bug-description
```

**Process:**
1. PR: `hotfix/xxx` → `main`
2. Accelerated review by admin
3. Merge after validation
4. **Important**: Backport to `staging` and `tests`

```bash
# Backport
git checkout staging
git merge main
git push origin staging

git checkout tests
git merge staging
git push origin tests
```

---

## Permission Summary

| Branch | Create PR | Approve PR | Merge | Direct Push |
|---------|----------|--------------|--------|-------------|
| `main` | All | Admins | Admins | None |
| `staging` | All | Lead Dev + Admins | Lead Dev + Admins | None |
| `tests` | All | All devs | All devs | None |
| Feature branches | Creator | N/A | N/A | Creator |

---

## Pre-Merge Checklist

### To `tests`
- [ ] Code review completed
- [ ] All CI/CD checks pass
- [ ] No conflicts
- [ ] Local tests pass

### To `staging`
- [ ] All features from `tests` validated
- [ ] Documentation updated
- [ ] Changelog prepared
- [ ] Review by lead dev

### To `main`
- [ ] Complete validation on `staging`
- [ ] Performance tests OK
- [ ] Business validation OK
- [ ] 2 approvals (including 1 admin)
- [ ] Rollback plan prepared
- [ ] Team communication ready

---

## GitHub Configuration

### Branch Protection Rules

Configure in: **Settings → Branches → Branch protection rules**

#### For `main`
```yaml
Branch name pattern: main
Require a pull request before merging
  Require approvals: 2
  Dismiss stale pull request approvals when new commits are pushed
  Require review from Code Owners
Require status checks to pass before merging
  Require branches to be up to date before merging
  - code-quality / lint
  - code-quality / format
  - code-quality / type-check
  - code-quality / security-audit
Require conversation resolution before merging
Require linear history
Restrict who can push to matching branches
  - Add: Admins team
```

#### For `staging`
```yaml
Branch name pattern: staging
Require a pull request before merging
  Require approvals: 1
  Dismiss stale pull request approvals when new commits are pushed
Require status checks to pass before merging
  - code-quality / lint
  - code-quality / format
  - code-quality / type-check
  - code-quality / security-audit
Require linear history
Restrict who can push to matching branches
  - Add: Lead Developers team
  - Add: Admins team
```

#### For `tests`
```yaml
Branch name pattern: tests
Require a pull request before merging
  Require approvals: 1
  Dismiss stale pull request approvals when new commits are pushed
Require status checks to pass before merging
  - code-quality / lint
  - code-quality / format
  - code-quality / type-check
```

---

## Resources

- [GitHub Branch Protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)

---

**Last updated**: March 2026
