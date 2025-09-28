import { Module } from '@nestjs/common';
import { I18nModule as NestI18nModule } from 'nestjs-i18n';
import { i18nConfig } from './i18n.config';

@Module({
  imports: [NestI18nModule.forRoot(i18nConfig)],
  exports: [NestI18nModule],
})
export class I18nConfigModule {}
