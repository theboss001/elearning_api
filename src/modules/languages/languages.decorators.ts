import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator to get the current language from request
 */
export const CurrentLanguage = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.i18nLang || 'en';
  },
);
