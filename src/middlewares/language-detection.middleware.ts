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
		let language = 'en';

		if (req.query.lang && typeof req.query.lang === 'string') {
			language = req.query.lang;
		}

		else if (req.cookies && req.cookies.language) {
			language = req.cookies.language;
		}

		else if (req.headers['accept-language']) {
			const acceptLanguage = req.headers['accept-language'];

			const languages = this.parseAcceptLanguage(acceptLanguage);
			language = this.getSupportedLanguage(languages);
		}

		language = this.normalizeLanguageCode(language);

		req.i18nLang = language;
		req.i18nService = this.i18nService;

		next();
	}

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


	private normalizeLanguageCode(language: string): string {
		return language.split('-')[0].toLowerCase();
	}
}
