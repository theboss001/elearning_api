import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator to get the current language from request
 */
export const CurrentLanguage = createParamDecorator(
	(data: unknown, ctx: ExecutionContext): string => {
		const request = ctx.switchToHttp().getRequest();
		//extract lang directly from the request object.
		const requestLang = request?.lang ?? null;
		//retrieve lang from the cookie
		const cookieLang =
			(request?.cookies['lang'] || request?.signedCookies['lang']) ?? null;
		//retrieve lang from the header
		const headerLang = request?.headers['accept-language']?.split(',')[0] ?? null;
		//retrieve lang from the query
		const queryLang = request?.query?.lang ?? null;
		//default to 'en' if no lang is found

		return (queryLang || requestLang || cookieLang || headerLang || 'en')
			.slice(0, 2)
			.toLowerCase();
	},
);
