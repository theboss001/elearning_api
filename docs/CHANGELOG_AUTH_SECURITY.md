# Authentication Security Update - Option A Implementation

**Date:** 2025-11-09  
**Type:** Security Enhancement  
**Impact:** Breaking Change for clients sending both JWT and API key

---

## Summary

Implemented **strict exclusivity authentication model** (Option A) to enhance security by rejecting requests that provide both JWT Bearer token and API key simultaneously.

---

## Changes Made

### 1. **JwtAuthGuard** (`src/guards/jwt-auth.guard.ts`)

#### Added Security Check

```typescript
// Security: Reject if both credentials are provided (ambiguous authentication)
if (bearerToken && apiKey) {
    this.exceptionService.BadRequestException(
        'common.auth.ambiguousAuth',
        'Ambiguous authentication: provide either Bearer token or x-api-key header, not both',
        this.extractLang(request),
    );
}
```

#### Updated Documentation

- Added "MUTUALLY EXCLUSIVE" clarification
- Documented security model (Option A)
- Added standards compliance references

### 2. **Translation Keys** (`src/locales/en/common.json`)

Added new error message:

```json
"auth": {
    "ambiguousAuth": "Ambiguous authentication: provide either Bearer token or x-api-key header, not both"
}
```

### 3. **Exception Filter Fix** (`src/exceptions/filters/application-exception.filter.ts`)

Fixed critical bug where filter was catching all exceptions:

```typescript
// Before: @Catch() - caught ALL exceptions
// After:  @Catch(ApplicationException) - only catches ApplicationException
```

This fixed:

- ✅ 409 Conflict now returns 409 (not 500)
- ✅ 404 Not Found now returns 404 (not 500)
- ✅ Translation keys now properly translated

### 4. **Documentation**

Created comprehensive security documentation:

- `docs/AUTHENTICATION_SECURITY.md` - Security model explanation
- `test/auth/exclusive-auth.e2e-spec.ts` - E2E test suite

---

## Breaking Changes

### ⚠️ Clients Affected

Any client currently sending **both** JWT and API key will receive:

**Before:**

```bash
curl -H "Authorization: Bearer <jwt>" \
     -H "x-api-key: <key>" \
     /instructors

# Response: 200 OK (JWT validated, API key ignored)
```

**After:**

```bash
curl -H "Authorization: Bearer <jwt>" \
     -H "x-api-key: <key>" \
     /instructors

# Response: 400 Bad Request
{
  "statusCode": 400,
  "errorCode": "BAD_REQUEST",
  "message": "Ambiguous authentication: provide either Bearer token or x-api-key header, not both"
}
```

### Migration Guide

**If you're a client sending both credentials:**

1. **Identify your use case:**
   - Human user? → Use JWT only
   - Service/automation? → Use API key only

2. **Update your requests:**

   ```bash
   # Option 1: JWT only (for user actions)
   curl -H "Authorization: Bearer <jwt>" /instructors

   # Option 2: API key only (for service actions)
   curl -H "x-api-key: <key>" /instructors
   ```

3. **Remove redundant credentials:**
   - Don't send both headers
   - Choose one authentication method per request

---

## Security Benefits

### 1. **Attack Surface Reduction**

- ❌ Prevents credential stuffing (testing JWT + API key combinations)
- ❌ Eliminates confused deputy attacks
- ❌ Blocks privilege escalation via credential mixing

### 2. **Clear Audit Trail**

- ✅ One request = One actor
- ✅ No ambiguity in "who did what"
- ✅ Simplified compliance reporting

### 3. **Standards Compliance**

- ✅ Follows AWS IAM single-credential principle
- ✅ Aligns with GitHub API authentication
- ✅ Matches Stripe API security model

### 4. **Monitoring & Detection**

- 🚨 Dual-credential attempts now logged as security events
- 🚨 Easy to detect suspicious behavior
- 🚨 Clear signal for potential attacks

---

## Testing

### Run E2E Tests

```bash
npm run test:e2e -- test/auth/exclusive-auth.e2e-spec.ts
```

### Manual Testing

#### Test 1: JWT Only (Should Pass)

```bash
curl -H "Authorization: Bearer <valid_jwt>" \
     http://localhost:3002/instructors
# Expected: 200 OK
```

#### Test 2: API Key Only (Should Pass)

```bash
curl -H "x-api-key: internal_dev_api_key_123456" \
     http://localhost:3002/instructors
# Expected: 200 OK
```

#### Test 3: Both Credentials (Should Fail)

```bash
curl -H "Authorization: Bearer <valid_jwt>" \
     -H "x-api-key: internal_dev_api_key_123456" \
     http://localhost:3002/instructors
# Expected: 400 Bad Request
```

#### Test 4: No Credentials (Should Fail)

```bash
curl http://localhost:3002/instructors
# Expected: 401 Unauthorized
```

---

## Rollback Plan

If this change causes issues, rollback by reverting the security check:

```typescript
// In src/guards/jwt-auth.guard.ts, remove lines 72-79:
// if (bearerToken && apiKey) {
//     this.exceptionService.BadRequestException(...);
// }
```

**Note:** Rollback is NOT recommended as it reintroduces security vulnerabilities.

---

## Monitoring

### Metrics to Track

1. **400 Errors on Authentication**
   - Spike indicates clients need migration
   - Monitor for 7 days post-deployment

2. **Dual-Credential Attempts**
   - Log all rejected dual-auth requests
   - Alert if > 10 attempts from same IP in 1 hour

3. **Authentication Success Rate**
   - Should remain stable after client migration
   - Drop indicates migration issues

### Alerting Rules

```yaml
# Example alert configuration
- alert: HighDualCredentialAttempts
  expr: rate(auth_ambiguous_rejected_total[5m]) > 10
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "High rate of dual-credential authentication attempts"
    description: "Possible attack or misconfigured client"
```

---

## Related Issues

- Fixed: Translation keys not being translated
- Fixed: 409/404 errors returning 500
- Enhanced: Security posture for authentication

---

## Next Steps

1. ✅ Deploy to staging
2. ⏳ Monitor for 48 hours
3. ⏳ Notify API consumers of breaking change
4. ⏳ Deploy to production
5. ⏳ Monitor production for 7 days

---

## Questions?

Contact:

- Security: <security@example.com>
- API Support: <api-support@example.com>
- Documentation: /docs/AUTHENTICATION_SECURITY.md
