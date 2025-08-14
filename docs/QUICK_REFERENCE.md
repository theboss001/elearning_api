# Configuration Quick Reference

## 🚀 Quick Start

### 1. Environment Setup
```bash
# Ensure .env.development is in project root
cp src/.env.development .env.development

# Start development server
npm run start:dev
```

### 2. Access Configuration
```typescript
// Environment
const port = this.configService.get<number>('ENVIRONMENT.APP_PORT');
const appName = this.configService.get<string>('ENVIRONMENT.APP_NAME');

// Database
const dbHost = this.configService.get<string>('DATABASE.host');
const dbPort = this.configService.get<number>('DATABASE.port');

// Features
const features = this.featureService.getFeatures();
```

## 📁 File Structure
```
.env.development          # Environment variables (ROOT)
src/
├── main.ts              # Dotenv configuration
├── config/
│   ├── config.module.ts # Main config module
│   ├── environment-config/
│   ├── database-config/
│   └── features-toogle/
```

## 🔧 Key Configuration Files

| File | Purpose | Key Changes |
|------|---------|-------------|
| `src/main.ts` | Load environment variables | Added `dotenv.config()` |
| `.env.development` | Environment variables | Moved to root, cleaned quotes |
| `src/config/config.module.ts` | Config module setup | Multiple env file paths |
| `src/config/environment-config/environment.config.ts` | Environment config | Added fallback values |

## 🚨 Common Issues & Fixes

### Issue: Environment variables undefined
**Fix**: Ensure `.env.development` is in project root, not in `src/`

### Issue: namingStrategy validation error
**Fix**: Already resolved - converts string to object automatically

### Issue: Feature toggle type errors
**Fix**: Already resolved - updated interfaces and service methods

## 📋 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Node environment |
| `APP_ENV` | `development` | Application environment |
| `APP_PORT` | `3000` | Application port |
| `APP_NAME` | `E-Learning API` | Application name |
| `APP_DESCRIPTION` | `API for E-Learning platform` | App description |
| `APP_VERSION` | `1.0.0` | Application version |
| `APP_AUTHOR` | `Development Team` | Application author |
| `APP_LICENSE` | `MIT` | License type |
| `APP_COPYRIGHT` | `2024` | Copyright year |
| `APP_CONTACT` | `dev@example.com` | Contact email |

## 🗄️ Database Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_HOST` | `localhost` | Database host |
| `DATABASE_PORT` | `5432` | Database port |
| `DATABASE_USERNAME` | `test_user` | Database username |
| `DATABASE_PASSWORD` | `secret123` | Database password |
| `DATABASE_NAME` | `test_db` | Database name |
| `DATABASE_SYNCHRONIZE` | `true` | Auto-sync schema |
| `DATABASE_LOGGING` | `false` | Enable SQL logging |

## ⚙️ Feature Toggles

| Method | Returns | Description |
|--------|---------|-------------|
| `getFeatures()` | `Record<string, FeatureToogleConfig>` | All features |
| `getFeaturesByScope(scope)` | `FeatureToogleConfig[]` | Features by scope |
| `getFeaturesByEnabled(enabled)` | `FeatureToogleConfig[]` | Features by enabled state |
| `getFeature(featureName)` | `FeatureToogleConfig` | Single feature |

## 🔍 Validation

All configurations are validated using `class-validator`:
- **Environment**: Required fields with fallbacks
- **Database**: Complex object validation
- **Features**: Flexible configuration validation

## 🚀 Development Commands

```bash
# Start development server
npm run start:dev

# Check TypeScript compilation
npx tsc --noEmit

# Run linter
npm run lint

# Run tests
npm run test
```

## 📚 Related Documentation

- [Configuration Setup Documentation](./CONFIGURATION_SETUP.md) - Detailed setup guide
- [NestJS Configuration](https://docs.nestjs.com/techniques/configuration) - Official docs
- [Class Validator](https://github.com/typestack/class-validator) - Validation library

## 🆘 Need Help?

1. Check console output for configuration loading logs
2. Verify `.env.development` file location and content
3. Ensure all required environment variables are set
4. Check TypeScript compilation for type errors
5. Review the detailed [Configuration Setup Documentation](./CONFIGURATION_SETUP.md)
