import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { I18nService } from 'nestjs-i18n';

// Extend Request interface to include custom properties
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      i18nLang?: string;
      i18nService?: I18nService;
    }
  }
}

@Injectable()
export class LanguageDetectionMiddleware implements NestMiddleware {
  constructor(private readonly i18nService: I18nService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Priority order for language detection:
    // 1. Query parameter: ?lang=en
    // 2. Cookie: language=en
    // 3. Accept-Language header
    // 4. Default to 'en'

    let language = 'en';

    // Check query parameter
    if (req.query.lang && typeof req.query.lang === 'string') {
      language = req.query.lang;
    }
    // Check cookie
    else if (req.cookies && req.cookies.language) {
      language = req.cookies.language;
    }
    // Check Accept-Language header
    else if (req.headers['accept-language']) {
      const acceptLanguage = req.headers['accept-language'];
      // Parse Accept-Language header and get the first supported language
      const languages = this.parseAcceptLanguage(acceptLanguage);
      language = this.getSupportedLanguage(languages);
    }

    // Normalize language code (e.g., 'en-US' -> 'en')
    language = this.normalizeLanguageCode(language);

    // Set language in request context
    req.i18nLang = language;
    req.i18nService = this.i18nService;

    next();
  }

  /**
   * Parse Accept-Language header
   */
  private parseAcceptLanguage(acceptLanguage: string): string[] {
    return acceptLanguage
      .split(',')
      .map(lang => {
        const [code, quality] = lang.trim().split(';q=');
        return {
          code: code.trim(),
          quality: quality ? parseFloat(quality) : 1.0,
        };
      })
      .sort((a, b) => b.quality - a.quality)
      .map(item => item.code);
  }

  /**
   * Get the first supported language from the list
   */
  private getSupportedLanguage(languages: string[]): string {
    const supportedLanguages = [
      'en',
      'fr',
      'es',
      'de',
      'ar',
      'sw',
      'am',
      'yo',
      'ig',
      'ha',
      'zu',
      'af',
      'ln',
    ];

    for (const lang of languages) {
      const normalizedLang = this.normalizeLanguageCode(lang);
      if (supportedLanguages.includes(normalizedLang)) {
        return normalizedLang;
      }
    }

    return 'en'; // Default fallback
  }

  /**
   * Normalize language code (e.g., 'en-US' -> 'en')
   */
  private normalizeLanguageCode(language: string): string {
    return language.split('-')[0].toLowerCase();
  }
}
