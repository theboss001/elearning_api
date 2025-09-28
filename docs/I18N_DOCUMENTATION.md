# Internationalization (i18n) Documentation

This document provides comprehensive documentation for the internationalization (i18n) implementation in the E-Learning API using NestJS and the `nestjs-i18n` package.

## Overview

The i18n implementation provides multi-language support for the API, allowing clients to receive responses in their preferred language. The system supports automatic language detection through multiple methods and provides a robust translation infrastructure supporting 13 languages total.

## Supported Languages

### European Languages
- **English (en)** - Default language
- **French (fr)** - Français
- **Spanish (es)** - Español
- **German (de)** - Deutsch

### African Languages
- **Arabic (ar)** - العربية (Most spoken language in Africa)
- **Swahili (sw)** - Kiswahili (East Africa's lingua franca)
- **Amharic (am)** - አማርኛ (Ethiopia's official language)
- **Yoruba (yo)** - Yorùbá (Nigeria and Benin)
- **Igbo (ig)** - Asụsụ Igbo (Nigeria)
- **Hausa (ha)** - Hausa (Nigeria and Niger)
- **Zulu (zu)** - IsiZulu (South Africa)
- **Afrikaans (af)** - Afrikaans (South Africa)
- **Lingala (ln)** - Lingála (Democratic Republic of Congo and Republic of Congo)

## Architecture

### Core Components

1. **I18n Configuration Module** (`src/config/i18n/`)
   - `i18n.config.ts` - Main configuration
   - `i18n.module.ts` - Module definition

2. **I18n Service** (`src/services/i18n/`)
   - `i18n.service.ts` - Custom i18n service with database integration
   - `i18n.decorators.ts` - Custom decorators for easy access
   - `i18n.module.ts` - Service module

3. **Language Detection Middleware** (`src/middlewares/`)
   - `language-detection.middleware.ts` - Automatic language detection

4. **Translation Files** (`src/locales/`)
   - Language-specific JSON files for translations

## Language Detection

The system detects the user's preferred language through the following priority order:

1. **Query Parameter**: `?lang=en`
2. **Cookie**: `language=en`
3. **Accept-Language Header**: `Accept-Language: fr-FR,fr;q=0.9,en;q=0.8`
4. **Default**: English (`en`)

## Usage Examples

### Basic Translation

```typescript
import { I18nService } from 'nestjs-i18n';
import { CurrentLanguage } from '@services/i18n';

@Controller('example')
export class ExampleController {
  constructor(private readonly i18nService: I18nService) {}

  @Get()
  async getMessage(@CurrentLanguage() lang: string) {
    const message = await this.i18nService.translate('welcome', { lang });
    return message;
  }
}
```

### Using Custom Decorators

```typescript
import { CurrentLanguage, I18n } from '@services/i18n';

@Controller('example')
export class ExampleController {
  @Get()
  async getMessage(
    @CurrentLanguage() lang: string,
    @I18n() i18nService: I18nService,
  ) {
    const message = await this.i18nService.translate('welcome', { lang });
    return message;
  }
}
```

### Error Messages with i18n

```typescript
@Controller('countries')
export class CountriesController {
  constructor(private readonly i18nService: I18nService) {}

  @Get(':code')
  async getCountryByCode(
    @Param('code') code: string,
    @CurrentLanguage() lang: string,
  ) {
    const result = await this.queryBus.execute(new GetCountryByCodeQuery(code));

    if (!result) {
      const message = await this.i18nService.translate('countries.notFound', { lang });
      throw new HttpException(message, HttpStatus.NOT_FOUND);
    }

    return result;
  }
}
```

## API Endpoints

### Language Management

- `GET /languages` - Get all supported languages
- `GET /languages/available` - Get available i18n language codes
- `GET /languages/:code` - Get language by ISO code
- `GET /languages/:code/supported` - Check if language is supported
- `GET /languages/current` - Get current language

### i18n Testing

- `GET /` - Welcome message (translated)
- `GET /i18n-test` - Test endpoint with all translations
- `GET /i18n-test?lang=fr` - Test with specific language

## Translation File Structure

```
src/locales/
├── en/
│   └── common.json
├── fr/
│   └── common.json
├── es/
│   └── common.json
├── de/
│   └── common.json
├── ar/
│   └── common.json
├── sw/
│   └── common.json
├── am/
│   └── common.json
├── yo/
│   └── common.json
├── ig/
│   └── common.json
├── ha/
│   └── common.json
├── zu/
│   └── common.json
└── af/
    └── common.json
```

### Translation Key Structure

```json
{
  "welcome": "Welcome to E-Learning API",
  "error": {
    "notFound": "Resource not found",
    "badRequest": "Bad request"
  },
  "success": {
    "created": "Resource created successfully",
    "retrieved": "Resource retrieved successfully"
  },
  "countries": {
    "title": "Countries",
    "notFound": "Country not found"
  }
}
```

## Configuration

### Environment Variables

No additional environment variables are required. The system uses the existing `NODE_ENV` for configuration.

### Database Integration

The i18n system integrates with the existing `SupportedLanguageEntity` to:
- Validate supported languages
- Provide language metadata
- Support dynamic language management

## Testing

### E2E Tests

Run the i18n E2E tests:

```bash
npm run test:e2e -- --testNamePattern="I18n"
```

### Unit Tests

Run the i18n unit tests:

```bash
npm run test -- --testNamePattern="AppI18nService"
```

### Manual Testing

1. **Test language detection via Accept-Language header:**
   ```bash
   # French
   curl -H "Accept-Language: fr" http://localhost:3000/
   
   # Arabic
   curl -H "Accept-Language: ar" http://localhost:3000/
   
   # Swahili
   curl -H "Accept-Language: sw" http://localhost:3000/
   ```

2. **Test language detection via query parameter:**
   ```bash
   # Spanish
   curl http://localhost:3000/i18n-test?lang=es
   
   # Yoruba
   curl http://localhost:3000/i18n-test?lang=yo
   
   # Zulu
   curl http://localhost:3000/i18n-test?lang=zu
   ```

3. **Test language detection via cookie:**
   ```bash
   # German
   curl -H "Cookie: language=de" http://localhost:3000/i18n-test
   
   # Hausa
   curl -H "Cookie: language=ha" http://localhost:3000/i18n-test
   
   # Afrikaans
   curl -H "Cookie: language=af" http://localhost:3000/i18n-test
   ```

## African Languages Details

### Geographic Coverage

#### North Africa
- **Arabic** - Morocco, Algeria, Tunisia, Egypt, Sudan, Libya

#### East Africa
- **Swahili** - Kenya, Tanzania, Uganda, Rwanda, Burundi
- **Amharic** - Ethiopia

#### West Africa
- **Yoruba** - Nigeria, Benin
- **Igbo** - Nigeria
- **Hausa** - Nigeria, Niger, Ghana, Cameroon

#### Southern Africa
- **Zulu** - South Africa
- **Afrikaans** - South Africa, Namibia

### Technical Considerations

#### RTL (Right-to-Left) Scripts
- **Arabic**: Requires RTL support for proper display
- **Other languages**: Use Latin script (LTR)

#### Encoding
- All languages use UTF-8 encoding
- Full support for special characters and accents

#### Fallback
- If a language is not supported, the API uses English as default
- Missing translations display the translation key

## Adding New Languages

1. **Create translation files:**
   ```bash
   mkdir src/locales/[language-code]
   touch src/locales/[language-code]/common.json
   ```

2. **Add translations:**
   ```json
   {
     "welcome": "Translation in new language",
     "error": {
       "notFound": "Error message in new language"
     }
   }
   ```

3. **Update supported languages in middleware:**
   ```typescript
   // src/middlewares/language-detection.middleware.ts
   const supportedLanguages = [
     'en', 'fr', 'es', 'de', // European languages
     'ar', 'sw', 'am', 'yo', 'ig', 'ha', 'zu', 'af', // African languages
     'new-lang' // New language
   ];
   ```

4. **Add language to database:**
   ```typescript
   // Use the seeder or create a migration
   const newLanguage = {
     name: 'New Language',
     nameLocal: 'Local Name',
     iso6391: 'nl',
     iso6392: 'nld',
     iso6393: 'nld',
   };
   ```

5. **Add tests:**
   ```typescript
   it('should return welcome message in [new-language]', () => {
     return request(app.getHttpServer())
       .get('/')
       .set('Accept-Language', 'new-language')
       .expect(200)
       .expect('Translation in new language');
   });
   ```

## Best Practices

1. **Always use the `@CurrentLanguage()` decorator** to get the current language
2. **Provide fallback messages** for missing translations
3. **Use nested keys** for better organization (e.g., `error.notFound`)
4. **Test all supported languages** in your endpoints
5. **Keep translation keys consistent** across all languages
6. **Use meaningful key names** that describe the content

## Troubleshooting

### Common Issues

1. **Missing translations**: Check if the translation key exists in all language files
2. **Language not detected**: Verify the Accept-Language header format
3. **Type errors**: Ensure proper typing for the I18nService
4. **Middleware not working**: Check if the middleware is properly configured in AppModule

### Debug Mode

Enable debug logging by setting `NODE_ENV=development` in your environment variables.

## File Structure

```
src/
├── config/i18n/
│   ├── i18n.config.ts
│   ├── i18n.module.ts
│   └── index.ts
├── services/i18n/
│   ├── i18n.service.ts
│   ├── i18n.service.spec.ts
│   ├── i18n.decorators.ts
│   ├── i18n.module.ts
│   └── index.ts
├── middlewares/
│   ├── language-detection.middleware.ts
│   └── index.ts
├── controllers/languages/
│   ├── languages.controller.ts
│   └── index.ts
├── locales/
│   ├── en/common.json
│   ├── fr/common.json
│   ├── es/common.json
│   ├── de/common.json
│   ├── ar/common.json
│   ├── sw/common.json
│   ├── am/common.json
│   ├── yo/common.json
│   ├── ig/common.json
│   ├── ha/common.json
│   ├── zu/common.json
│   └── af/common.json
└── generated/
    └── i18n.generated.ts (auto-generated)
```

## Future Enhancements

1. **Pluralization support** for complex grammar rules
2. **Date and number formatting** based on locale
3. **RTL (Right-to-Left) language support** for Arabic
4. **Dynamic translation loading** from external services
5. **Translation management interface** for content managers
6. **Caching layer** for improved performance
7. **Translation validation** to ensure completeness

## Impact

This implementation allows the E-Learning API to serve users in **12 languages total**, including **8 major African languages**, covering a population of over **400 million people** across the African continent.

The API is now truly **multilingual and inclusive**, respecting the linguistic diversity of Africa and providing a localized experience for users worldwide.

## Related Documentation

- [NestJS i18n Documentation](https://nestjs-i18n.com/)
- [ISO 639 Language Codes](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes)
- [Accept-Language Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Accept-Language)
- [Unicode Support for African Scripts](https://unicode.org/charts/)
- [RTL Language Support](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Writing_Modes)
