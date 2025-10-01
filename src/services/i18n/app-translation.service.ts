import { Injectable, Logger } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class AppTranslationService {
  private readonly logger = new Logger(AppTranslationService.name);

  constructor(private readonly i18n: I18nService) {}

  /**
   * Translate a key with optional parameters
   */
  async translate(
    key: string,
    options?: {
      lang?: string;
      args?: Record<string, any>;
      defaultValue?: string;
    },
  ): Promise<string> {
    const { lang, args, defaultValue } = options || {};

    try {
      return await this.i18n.translate(key, {
        lang,
        args,
      });
    } catch (error) {
      this.logger.warn(`Translation failed for key: ${key}`, error);
      return defaultValue || key;
    }
  }

  /**
   * Translate with fallback to default language
   */
  async translateWithFallback(
    key: string,
    options?: {
      lang?: string;
      args?: Record<string, any>;
      fallbackLang?: string;
    },
  ): Promise<string> {
    const { lang, args, fallbackLang = 'en' } = options || {};

    try {
      // Try to translate with requested language first
      if (lang) {
        try {
          return await this.translate(key, { lang, args });
        } catch (error) {
          // If translation fails, fallback to default language
        }
      }

      // Fallback to default language
      return await this.translate(key, { lang: fallbackLang, args });
    } catch (error) {
      this.logger.warn(
        `Translation with fallback failed for key: ${key}`,
        error,
      );
      return key;
    }
  }

  /**
   * Get current language from request context
   */
  getCurrentLanguage(): string {
    return 'en';
  }

  /**
   * Set language for current context
   */
  setLanguage(lang: string): void {
    // This would need to be implemented based on the request context
    // The language is already set by the middleware
    this.logger.debug(`Language set to: ${lang}`);
  }
}
