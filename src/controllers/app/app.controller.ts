import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from '../../app.service';
import { I18nService, I18nLang } from 'nestjs-i18n';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly i18nService: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get welcome message' })
  async getHello(@I18nLang() lang: string): Promise<string> {
    const message = await this.i18nService.translate('common.welcome', {
      lang,
    });
    return message as string;
  }

  @Get('i18n-test')
  @ApiOperation({ summary: 'Test i18n functionality' })
  @ApiQuery({
    name: 'lang',
    required: false,
    description:
      'Language code (en, fr, es, de, ar, sw, am, yo, ig, ha, zu, af, ln)',
  })
  async testI18n(
    @Query('lang') lang?: string,
    @I18nLang() currentLang?: string,
  ) {
    const testLang = lang || currentLang || 'en';

    const translations = {
      welcome: await this.i18nService.translate('common.welcome', {
        lang: testLang,
      }),
      hello: await this.i18nService.translate('common.hello', {
        lang: testLang,
      }),
      goodbye: await this.i18nService.translate('common.goodbye', {
        lang: testLang,
      }),
      error: {
        notFound: await this.i18nService.translate('common.error.notFound', {
          lang: testLang,
        }),
        badRequest: await this.i18nService.translate(
          'common.error.badRequest',
          {
            lang: testLang,
          },
        ),
      },
      success: {
        created: await this.i18nService.translate('common.success.created', {
          lang: testLang,
        }),
        retrieved: await this.i18nService.translate(
          'common.success.retrieved',
          {
            lang: testLang,
          },
        ),
      },
      countries: {
        title: await this.i18nService.translate('common.countries.title', {
          lang: testLang,
        }),
        notFound: await this.i18nService.translate(
          'common.countries.notFound',
          {
            lang: testLang,
          },
        ),
      },
    };

    return {
      success: true,
      message: 'i18n test completed',
      language: testLang,
      translations,
    };
  }
}
