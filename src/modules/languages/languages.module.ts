import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LanguagesController } from '@controllers/languages';
import { LanguagesService } from './languages.service';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { EnvironmentConfigModule } from '@config/environment-config/environment-config.module';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppTranslationModule } from '@services/i18n/app-translation.module';
import { RepositoriesModule } from '@repositories/repositories.module';

@Module({
	imports: [
		TypeOrmModule.forFeature([SupportedLanguageEntity]),
		AppTranslationModule,
		ExceptionsModule,
		RepositoriesModule,
		EnvironmentConfigModule,
	],
	controllers: [LanguagesController],
	providers: [LanguagesService],
	exports: [LanguagesService],
})
export class LanguagesModule {}
