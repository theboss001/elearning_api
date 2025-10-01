import { Injectable, Logger } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { AppTranslationService } from '@services/i18n/app-translation.service';

export interface LanguageResponse {
  success: boolean;
  message: string;
  data: unknown;
  count?: number;
}

@Injectable()
export class LanguagesService {
  private readonly logger = new Logger(LanguagesService.name);

  constructor(
    @InjectRepository(SupportedLanguageEntity)
    private readonly languageRepository: Repository<SupportedLanguageEntity>,
    private readonly appTranslationService: AppTranslationService,
  ) {
    this.logger.log('LanguagesService constructor called');
  }

  /**
   * Get all supported languages
   */
  async getAllLanguages(targetLang: string): Promise<LanguageResponse> {
    try {
      const languages = await this.getSupportedLanguages();
      const message = await this.appTranslationService.translate(
        'common.success.retrieved',
        { lang: targetLang },
      );

      return {
        success: true,
        message,
        data: languages,
        count: languages.length,
      };
    } catch (error) {
      this.logger.error('Error getting all languages:', error);
      throw error;
    }
  }

  /**
   * Get available languages for i18n
   */
  async getAvailableLanguages(targetLang: string): Promise<LanguageResponse> {
    try {
      const languages = await this.getSupportedLanguages();
      // Clean up language codes by trimming whitespace and filtering out empty values
      const availableLanguages = languages
        .map(lang => lang.iso6391?.trim())
        .filter(code => code && code.length > 0)
        .filter((code, index, array) => array.indexOf(code) === index); // Remove duplicates

      const message = await this.appTranslationService.translate(
        'common.success.retrieved',
        { lang: targetLang },
      );

      return {
        success: true,
        message,
        data: availableLanguages,
        count: availableLanguages.length,
      };
    } catch (error) {
      this.logger.error('Error getting available languages:', error);
      throw error;
    }
  }

  /**
   * Get current language
   */
  async getCurrentLanguage(targetLang: string): Promise<LanguageResponse> {
    try {
      const currentLang = 'en'; // Default language
      const message = await this.appTranslationService.translate(
        'common.success.retrieved',
        { lang: targetLang },
      );

      return {
        success: true,
        message,
        data: {
          currentLanguage: currentLang,
          requestedLanguage: targetLang,
        },
      };
    } catch (error) {
      this.logger.error('Error getting current language:', error);
      throw error;
    }
  }

  /**
   * Get language by ISO code
   */
  async getLanguageByCode(
    code: string,
    targetLang: string,
  ): Promise<LanguageResponse> {
    try {
      const language = await this.getLanguageByIsoCode(code);

      if (!language) {
        throw new Error('Language not found');
      }

      const message = await this.appTranslationService.translate(
        'common.success.retrieved',
        { lang: targetLang },
      );

      return {
        success: true,
        message,
        data: language,
      };
    } catch (error) {
      this.logger.error(`Error getting language by code ${code}:`, error);
      throw error;
    }
  }

  /**
   * Check if language is supported
   */
  async isLanguageSupported(
    code: string,
    targetLang: string,
  ): Promise<LanguageResponse> {
    try {
      const language = await this.getLanguageByIsoCode(code);
      const isSupported = !!language;
      const message = await this.appTranslationService.translate(
        'common.success.retrieved',
        { lang: targetLang },
      );

      return {
        success: true,
        message,
        data: {
          code,
          isSupported,
        },
      };
    } catch (error) {
      this.logger.error(
        `Error checking if language ${code} is supported:`,
        error,
      );
      throw error;
    }
  }

  /**
   * Get all supported languages from database
   */
  private async getSupportedLanguages(): Promise<SupportedLanguageEntity[]> {
    // Get distinct languages by ISO code to avoid duplicates from multiple countries
    return await this.languageRepository
      .createQueryBuilder('language')
      .select([
        'language.id',
        'language.name',
        'language.nameLocal',
        'language.iso6391',
        'language.iso6392',
        'language.iso6393',
      ])
      .distinctOn(['language.iso6391'])
      .orderBy('language.iso6391', 'ASC')
      .getMany();
  }

  /**
   * Get language by ISO code
   */
  private async getLanguageByIsoCode(
    isoCode: string,
  ): Promise<SupportedLanguageEntity | null> {
    return await this.languageRepository.findOne({
      where: [{ iso6391: isoCode }, { iso6392: isoCode }, { iso6393: isoCode }],
    });
  }
}
