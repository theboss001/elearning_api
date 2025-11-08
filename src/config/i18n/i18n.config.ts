import {
	I18nOptions,
	I18nJsonLoader,
	AcceptLanguageResolver,
	QueryResolver,
	CookieResolver,
	HeaderResolver,
} from 'nestjs-i18n';
import { join } from 'path';

export const i18nConfig: I18nOptions = {
	fallbackLanguage: 'en',
	loader: I18nJsonLoader,
	loaderOptions: {
		path: join(__dirname, '../../locales/'),
		watch: true,
	},
	typesOutputPath: join(__dirname, '../../generated/i18n.generated.ts'),
	resolvers: [
		AcceptLanguageResolver,
		{ use: QueryResolver, options: ['lang'] },
		{ use: CookieResolver, options: ['lang'] },
		{ use: HeaderResolver, options: ['lang'] },
	],
	logging: process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
};
