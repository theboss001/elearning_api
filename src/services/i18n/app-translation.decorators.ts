import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

/**
 * Decorator to get the current language from request
 */
export const CurrentLanguage = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.i18nLang || 'en';
  },
);

/**
 * Decorator to get the I18nService instance
 */
export const I18n = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): I18nService => {
    const request = ctx.switchToHttp().getRequest();
    return request.i18nService;
  },
);

/**
 * Decorator to get translated message
 */
export const Translate = createParamDecorator(
  (key: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const i18nService: I18nService = request.i18nService;
    const lang = request.i18nLang || 'en';

    return i18nService.translate(key, { lang });
  },
);
