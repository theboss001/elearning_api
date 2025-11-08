# Documentation

This directory contains all documentation for the E-Learning API project.

## Available Documentation

### Core Modules

#### [AUTHENTICATION.md](./AUTHENTICATION.md)

Complete authentication and authorization system documentation:
- JWT-based authentication (access & refresh tokens)
- Multi-entity support (User, Instructor, Administrator)
- AppJwtModule - Token generation and validation
- AuthModule - CQRS authentication logic
- GuardsModule - Route protection (JwtAuthGuard, RolesGuard, etc.)
- Role-based access control (RBAC)
- Email verification and password reset flows
- Swagger/OpenAPI integration
- Security best practices

#### [EMAIL_MODULE.md](./EMAIL_MODULE.md)

Email service documentation with Resend integration:
- Resend email provider setup
- HTML templates with Handlebars
- Internationalization (i18n) support
- Template partials and reusable components
- Email verification workflows
- Password reset emails
- CQRS commands and events
- Testing and troubleshooting

#### [API_KEY_AUTHENTICATION.md](./API_KEY_AUTHENTICATION.md)

API key authentication for external services:
- ApiKeyGuard implementation
- Service types (SCHEDULER, WEBHOOK, AI_AGENT, etc.)
- API key management (create, revoke, rotate)
- Permission-based access control
- Security best practices (hashing, expiration, rate limiting)
- Testing and migration guide

### Features

#### [I18N_DOCUMENTATION.md](./I18N_DOCUMENTATION.md)

Complete internationalization (i18n) documentation covering:

- 13 supported languages (4 European + 9 African)
- Language detection methods
- Usage examples and best practices
- API endpoints for language management
- Testing procedures
- Troubleshooting guide

### Setup & Configuration

#### [CONFIGURATION_SETUP.md](./CONFIGURATION_SETUP.md)

Environment configuration and setup guide

#### [DOCKER.md](./DOCKER.md)

Docker setup and deployment guide

#### [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)

Quick reference guide for common tasks

## Quick Start

1. __Read the main documentation__: [I18N_DOCUMENTATION.md](./I18N_DOCUMENTATION.md)
2. **Test the i18n implementation**: `./scripts/test-i18n.sh`
3. **Run the application**: `npm run start:dev`
4. **Access Swagger docs**: `http://localhost:3000/api/docs`

## Supported Languages

### European Languages

- English (en) - Default
- French (fr) - Français
- Spanish (es) - Español
- German (de) - Deutsch

### African Languages

- Arabic (ar) - العربية
- Swahili (sw) - Kiswahili
- Amharic (am) - አማርኛ
- Yoruba (yo) - Yorùbá
- Igbo (ig) - Asụsụ Igbo
- Hausa (ha) - Hausa
- Zulu (zu) - IsiZulu
- Afrikaans (af) - Afrikaans
- Lingala (ln) - Lingála

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# i18n specific tests
npm run test:e2e -- --testNamePattern="I18n"

# Manual i18n testing
./scripts/test-i18n.sh
```

## API Endpoints

- `GET /` - Welcome message (translated)
- `GET /i18n-test` - Test all translations
- `GET /languages` - Get supported languages
- `GET /languages/available` - Get available language codes
- `GET /languages/:code` - Get language by code
- `GET /languages/:code/supported` - Check language support
- `GET /languages/current` - Get current language