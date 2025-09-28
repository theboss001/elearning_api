import { Injectable, Logger } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
@Injectable()
export class AppI18nService {
  private readonly logger = new Logger(AppI18nService.name);
  constructor(
    private readonly i18n: I18nService,
    @InjectRepository(SupportedLanguageEntity)
    private readonly languageRepository: Repository<SupportedLanguageEntity>,
  ) {}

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
   * Get all supported languages from database
   */
  async getSupportedLanguages(): Promise<SupportedLanguageEntity[]> {
    return await this.languageRepository.find({
      order: { name: 'ASC' },
    });
  }

  /**
   * Get language by ISO code
   */
  async getLanguageByIsoCode(
    isoCode: string,
  ): Promise<SupportedLanguageEntity | null> {
    return await this.languageRepository.findOne({
      where: [{ iso6391: isoCode }, { iso6392: isoCode }, { iso6393: isoCode }],
    });
  }

  /**
   * Check if language is supported
   */
  async isLanguageSupported(isoCode: string): Promise<boolean> {
    const language = await this.getLanguageByIsoCode(isoCode);
    return !!language;
  }

  /**
   * Get available languages for i18n
   */
  async getAvailableLanguages(): Promise<string[]> {
    const languages = await this.getSupportedLanguages();
    return languages.map((lang) => lang.iso6391.trim());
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
      // Try to translate with requested language
      if (lang && (await this.isLanguageSupported(lang))) {
        return await this.translate(key, { lang, args });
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
    // This would need to be implemented based on the request context
    // For now, return a default value
    return 'en';
  }

  /**
   * Set language for current context
   */
  setLanguage(lang: string): void {
    // This would need to be implemented based on the request context
    // The language is already set by the middleware
    this.logger.log(`Language set to: ${lang}`);
  }
}
