import { Module } from '@nestjs/common';
import { AppTranslationService } from './app-translation.service';
import { I18nConfigModule } from '@common/config';

@Module({
	imports: [I18nConfigModule],
	providers: [AppTranslationService],
	exports: [AppTranslationService],
})
export class AppTranslationModule {}
