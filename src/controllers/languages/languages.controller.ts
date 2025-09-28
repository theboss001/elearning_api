import { Controller, Get, Param, HttpException } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { I18nService } from 'nestjs-i18n';
import { CurrentLanguage, AppI18nService } from '@services/i18n';
import { ExceptionsService } from '@exceptions/exceptions.service';

@ApiTags('languages')
@Controller('languages')
export class LanguagesController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly i18nService: I18nService,
    private readonly appI18nService: AppI18nService,
    private readonly exceptionsService: ExceptionsService,
  ) {}

  /**
   * Get all supported languages
   * GET /languages
   */
  @Get()
  @ApiOperation({
    summary: 'Get all supported languages',
    description: 'Retrieves all languages supported by the platform',
  })
  @ApiOkResponse({
    description: 'Languages retrieved successfully',
  })
  async getAllLanguages(@CurrentLanguage() lang: string) {
    try {
      const languages = await this.appI18nService.getSupportedLanguages();
      const message = await this.i18nService.translate(
        'common.success.retrieved',
        {
          lang,
        },
      );

      return {
        success: true,
        message,
        data: languages,
        count: languages.length,
      };
    } catch (error) {
      await this.exceptionsService.InternalServerErrorException(
        'common.error.internalServerError',
        undefined,
        lang,
      );
    }
  }

  /**
   * Get available languages for i18n
   * GET /languages/available
   */
  @Get('available')
  @ApiOperation({
    summary: 'Get available i18n languages',
    description: 'Retrieves language codes available for internationalization',
  })
  @ApiOkResponse({
    description: 'Available languages retrieved successfully',
  })
  async getAvailableLanguages(@CurrentLanguage() lang: string) {
    try {
      const availableLanguages =
        await this.appI18nService.getAvailableLanguages();
      const message = await this.i18nService.translate(
        'common.success.retrieved',
        {
          lang,
        },
      );

      return {
        success: true,
        message,
        data: availableLanguages,
        count: availableLanguages.length,
      };
    } catch (error) {
      await this.exceptionsService.InternalServerErrorException(
        'common.error.internalServerError',
        undefined,
        lang,
      );
    }
  }

  /**
   * Get current language
   * GET /languages/current
   */
  @Get('current')
  @ApiOperation({
    summary: 'Get current language',
    description: 'Retrieves the current language being used for the request',
  })
  @ApiOkResponse({
    description: 'Current language retrieved successfully',
  })
  async getCurrentLanguage(@CurrentLanguage() lang: string) {
    try {
      const currentLang = this.appI18nService.getCurrentLanguage();
      const message = await this.i18nService.translate(
        'common.success.retrieved',
        {
          lang,
        },
      );

      return {
        success: true,
        message,
        data: {
          currentLanguage: currentLang,
          requestedLanguage: lang,
        },
      };
    } catch (error) {
      await this.exceptionsService.InternalServerErrorException(
        'common.error.internalServerError',
        undefined,
        lang,
      );
    }
  }

  /**
   * Get language by ISO code
   * GET /languages/:code
   */
  @Get(':code')
  @ApiOperation({
    summary: 'Get language by ISO code',
    description:
      'Retrieves a specific language using its ISO 639-1, 639-2, or 639-3 code',
  })
  @ApiParam({
    name: 'code',
    description: 'ISO language code (639-1, 639-2, or 639-3)',
    example: 'en',
  })
  @ApiOkResponse({
    description: 'Language retrieved successfully',
  })
  @ApiNotFoundResponse({
    description: 'Language not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid language code',
  })
  async getLanguageByCode(
    @Param('code') code: string,
    @CurrentLanguage() lang: string,
  ) {
    try {
      const language = await this.appI18nService.getLanguageByIsoCode(code);

      if (!language) {
        await this.exceptionsService.NotFoundException(
          'common.languages.notFound',
          undefined,
          lang,
        );
      }

      const message = await this.i18nService.translate(
        'common.success.retrieved',
        {
          lang,
        },
      );

      return {
        success: true,
        message,
        data: language,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      await this.exceptionsService.InternalServerErrorException(
        'common.error.internalServerError',
        undefined,
        lang,
      );
    }
  }

  /**
   * Check if language is supported
   * GET /languages/:code/supported
   */
  @Get(':code/supported')
  @ApiOperation({
    summary: 'Check if language is supported',
    description: 'Checks if a language code is supported by the platform',
  })
  @ApiParam({
    name: 'code',
    description: 'ISO language code to check',
    example: 'en',
  })
  @ApiOkResponse({
    description: 'Language support status retrieved successfully',
  })
  async isLanguageSupported(
    @Param('code') code: string,
    @CurrentLanguage() lang: string,
  ) {
    try {
      const isSupported = await this.appI18nService.isLanguageSupported(code);
      const message = await this.i18nService.translate(
        'common.success.retrieved',
        {
          lang,
        },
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
      await this.exceptionsService.InternalServerErrorException(
        'common.error.internalServerError',
        undefined,
        lang,
      );
    }
  }
}
