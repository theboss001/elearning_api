import {
	I18nOptions,
	I18nJsonLoader,
	AcceptLanguageResolver,
	QueryResolver,
	CookieResolver,
	HeaderResolver,
} from 'nestjs-i18n';
import { join } from 'path';
import { existsSync } from 'fs';

const candidatePaths = [
	join(__dirname, '../../locales/'),
	join(process.cwd(), 'src', 'locales'),
	join(process.cwd(), 'dist', 'src', 'locales'),
	join(process.cwd(), 'dist', 'locales'),
];

const resolvedLocalesPath = candidatePaths.find(path => existsSync(path)) ?? candidatePaths[0];

export const i18nConfig: I18nOptions = {
	fallbackLanguage: 'en',
	loader: I18nJsonLoader,
	loaderOptions: {
		path: resolvedLocalesPath,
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
