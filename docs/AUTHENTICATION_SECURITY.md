# Authentication Security Model

## Overview

This API implements a **strict exclusivity authentication model** where requests must provide **exactly one** authentication method: either JWT Bearer token OR API key, but never both.

## Security Decision: Option A (Mutual Exclusion)

### Rationale

After careful security analysis, we chose **Option A: Strict Exclusivity** over dual-authentication for the following reasons:

#### 1. **Single-Actor Principle**

- One request = One identity
- Clear audit trail
- No ambiguity in authorization decisions

#### 2. **Attack Surface Reduction**

- Prevents credential stuffing attacks (testing JWT + API key combinations)
- Eliminates confused deputy vulnerabilities
- Reduces complexity = fewer bugs

#### 3. **Compliance & Auditability**

- GDPR-compliant (clear actor identification)
- PCI-DSS-compliant (separation of identities)
- Simple audit logs (one actor per action)

#### 4. **Standards Alignment**

- AWS IAM: Single credential per request
- GitHub API: Token OR OAuth, not both
- Stripe API: API key OR OAuth token

### Security Score Comparison

| Criterion | Option A (Exclusive) | Option B (Dual-auth) |
|-----------|---------------------|----------------------|
| Simplicity | 10/10 | 4/10 |
| Auditability | 10/10 | 5/10 |
| Attack Resistance | 9/10 | 5/10 |
| Compliance | 10/10 | 6/10 |
| **TOTAL** | **39/40** | **20/40** |

---

## Implementation

### Request Flow

```
┌─────────────────────────────────────────┐
│ HTTP Request                            │
│   Authorization: Bearer <jwt>           │
│   x-api-key: <key>                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ JwtAuthGuard (Global)                   │
│                                         │
│ Extract JWT and API key                 │
│                                         │
│ BOTH present? ──YES──> ❌ 400 Bad Request│
│      │                                  │
│     NO                                  │
│      │                                  │
│ JWT present? ──YES──> Validate JWT      │
│      │                                  │
│     NO                                  │
│      │                                  │
│ API key present? ──YES──> Delegate      │
│      │                                  │
│     NO                                  │
│      │                                  │
│ ❌ 401 Unauthorized                     │
└─────────────────────────────────────────┘
```

### Error Responses

#### Ambiguous Authentication (400)

```json
{
  "statusCode": 400,
  "errorCode": "BAD_REQUEST",
  "message": "Ambiguous authentication: provide either Bearer token or x-api-key header, not both",
  "timestamp": "2025-11-09T15:30:00.000Z",
  "path": "/instructors"
}
```

#### Missing Authentication (401)

```json
{
  "statusCode": 401,
  "errorCode": "UNAUTHORIZED",
  "message": "Authentication required. Provide Bearer token or x-api-key header.",
  "timestamp": "2025-11-09T15:30:00.000Z",
  "path": "/instructors"
}
```

---

## Usage Examples

### ✅ Valid: JWT Only

```bash
curl -H "Authorization: Bearer eyJhbGc..." \
     https://api.example.com/instructors
```

### ✅ Valid: API Key Only

```bash
curl -H "x-api-key: internal_service_key_123" \
     https://api.example.com/instructors
```

### ❌ Invalid: Both Credentials

```bash
curl -H "Authorization: Bearer eyJhbGc..." \
     -H "x-api-key: internal_service_key_123" \
     https://api.example.com/instructors

# Response: 400 Bad Request
```

### ❌ Invalid: No Credentials

```bash
curl https://api.example.com/instructors

# Response: 401 Unauthorized
```

---

## Security Monitoring

### Alerts to Monitor

1. **Dual Credential Attempts**
   - Alert when requests include both JWT and API key
   - May indicate credential stuffing attack
   - Log: IP, user-agent, timestamp

2. **High Frequency 400 Errors**
   - Multiple ambiguous auth errors from same IP
   - Potential automated attack
   - Consider rate limiting or blocking

3. **Credential Rotation**
   - Monitor for sudden increase in dual-auth attempts
   - May indicate compromised credentials being tested

### Audit Log Example

```json
{
  "event": "ambiguous_authentication_rejected",
  "timestamp": "2025-11-09T15:30:00.000Z",
  "ipAddress": "192.168.1.100",
  "userAgent": "curl/7.64.1",
  "endpoint": "/instructors",
  "jwtPresent": true,
  "apiKeyPresent": true,
  "severity": "warning",
  "action": "rejected_400"
}
```

---

## Future Considerations

### If Dual-Auth Becomes Necessary

If a legitimate use case emerges for dual-authentication (e.g., service acting on behalf of user), implement:

1. **Explicit Delegation Mechanism**

   ```
   x-api-key: service_key_123
   x-on-behalf-of: user_id_456
   x-delegation-token: <signed_proof>
   ```

2. **Delegation Table**

   ```sql
   CREATE TABLE service_user_delegations (
     service_id UUID,
     user_id UUID,
     granted_by UUID,
     expires_at TIMESTAMP,
     scopes TEXT[]
   );
   ```

3. **Enhanced Audit Trail**
   - Log both service and delegated user
   - Track all delegated actions
   - Alert on suspicious delegations

---

## Testing

See `test/auth/exclusive-auth.e2e-spec.ts` for comprehensive test coverage:

- ✅ JWT-only authentication
- ✅ API key-only authentication
- ✅ Rejection of dual credentials
- ✅ Rejection of missing credentials
- ✅ Public route bypass
- ✅ Security monitoring

---

## References

- [AWS IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [GitHub API Authentication](https://docs.github.com/en/rest/overview/authenticating-to-the-rest-api)
- [Stripe API Security](https://stripe.com/docs/security)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

## Contact

For security concerns or questions about this authentication model:

- Security Team: <security@example.com>
- Documentation: /docs/API_KEY_AUTHENTICATION.md
