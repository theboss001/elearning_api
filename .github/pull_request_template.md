## Description

<!-- Briefly describe the changes made -->

## Type of Change

<!-- Check the appropriate boxes -->

- [ ] New feature
- [ ] Bug fix
- [ ] Hotfix (urgent fix)
- [ ] Refactoring
- [ ] Documentation
- [ ] Tests
- [ ] Configuration / Maintenance

## Related Issue

<!-- Link to GitHub issue if applicable -->

Closes #(issue number)

## Tests Performed

<!-- Describe the tests you have performed -->

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual tests performed
- [ ] Tests on local environment

**Test details:**
<!-- Describe how you tested your changes -->

## Screenshots (if applicable)

<!-- Add screenshots if relevant -->

## Checklist

### Code Quality
- [ ] Code follows project conventions
- [ ] Code is commented when necessary
- [ ] No unnecessary commented code
- [ ] No console.log or debug code

### Tests & CI/CD
- [ ] All tests pass locally (`npm run test`)
- [ ] Linting passes (`npm run lint`)
- [ ] Formatting is correct (`npm run format`)
- [ ] Type checking passes (`npx tsc --noEmit`)

### Documentation
- [ ] Documentation updated if necessary
- [ ] JSDoc comments added for new functions
- [ ] README updated if necessary

### Database
- [ ] Migrations created if necessary
- [ ] Seeders updated if necessary
- [ ] No direct database modifications

### Security
- [ ] No credentials or secrets in code
- [ ] Sensitive variables use environment variables
- [ ] User input validation
- [ ] Appropriate error handling

## Deployment

<!-- Check the target branch -->

- [ ] To `tests` (quick validation)
- [ ] To `staging` (pre-production)
- [ ] To `main` (production - admins only)

## Additional Notes

<!-- Add any additional information useful for reviewers -->

## Suggested Reviewers

<!-- Mention people who should review this PR -->

@mention-reviewer

---

**For admins only (merge to main):**

- [ ] Changelog updated
- [ ] Version bump performed
- [ ] Rollback plan prepared
- [ ] Team communication ready
