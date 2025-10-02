import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { I18nService, I18n, I18nContext } from 'nestjs-i18n';
import { LanguagesService } from '@modules/languages/languages.service';
import { ExceptionsService } from '@exceptions/exceptions.service';

@ApiTags('languages')
@Controller('languages')
export class LanguagesController {
  constructor(
    private readonly i18nService: I18nService,
    private readonly languagesService: LanguagesService,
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
  async getAllLanguages(
    @I18n() i18n: I18nContext,
    @Query('lang') lang?: string,
  ) {
    const targetLang = lang || i18n.lang;
    return await this.languagesService.getAllLanguages(targetLang);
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
  async getAvailableLanguages(
    @I18n() i18n: I18nContext,
    @Query('lang') lang?: string,
  ) {
    const targetLang = lang || i18n.lang;
    return await this.languagesService.getAvailableLanguages(targetLang);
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
  async getCurrentLanguage(
    @I18n() i18n: I18nContext,
    @Query('lang') lang?: string,
  ) {
    const targetLang = lang || i18n.lang;
    return await this.languagesService.getCurrentLanguage(targetLang);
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
    @I18n() i18n: I18nContext,
    @Query('lang') lang?: string,
  ) {
    const targetLang = lang || i18n.lang;
    return await this.languagesService.getLanguageByCode(code, targetLang);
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
    @I18n() i18n: I18nContext,
    @Query('lang') lang?: string,
  ) {
    const targetLang = lang || i18n.lang;
    return await this.languagesService.isLanguageSupported(code, targetLang);
  }
}
