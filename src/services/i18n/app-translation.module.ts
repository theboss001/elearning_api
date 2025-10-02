import { Module } from '@nestjs/common';
import { AppTranslationService } from './app-translation.service';
import { I18nConfigModule } from '@config/i18n';

@Module({
  imports: [I18nConfigModule],
  providers: [AppTranslationService],
  exports: [AppTranslationService],
})
export class AppTranslationModule {}
