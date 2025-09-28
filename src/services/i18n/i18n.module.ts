import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppI18nService } from './i18n.service';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { I18nConfigModule } from '@config/i18n';

@Module({
  imports: [
    I18nConfigModule,
    TypeOrmModule.forFeature([SupportedLanguageEntity]),
  ],
  providers: [AppI18nService],
  exports: [AppI18nService],
})
export class I18nServiceModule {}
