import {
  I18nOptions,
  I18nJsonLoader,
  AcceptLanguageResolver,
  QueryResolver,
  CookieResolver,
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
  resolvers: [AcceptLanguageResolver, QueryResolver, CookieResolver],
  logging: process.env.NODE_ENV === 'development',
};
