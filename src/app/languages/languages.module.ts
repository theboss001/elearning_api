import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppTranslationModule } from '@services/i18n';
import { EnvironmentConfigModule } from '@common/config';
import { LanguagesController } from './languages.controller';
import {
	GetAllLanguagesHandler,
	GetAvailableLanguagesHandler,
	GetCurrentLanguageHandler,
	GetLanguageByCodeHandler,
	IsLanguageSupportedHandler,
} from './handlers';

const QueryHandlers = [
	GetAllLanguagesHandler,
	GetAvailableLanguagesHandler,
	GetCurrentLanguageHandler,
	GetLanguageByCodeHandler,
	IsLanguageSupportedHandler,
];

@Module({
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([SupportedLanguageEntity]),
		AppTranslationModule,
		ExceptionsModule,
		RepositoriesModule,
		EnvironmentConfigModule,
	],
	controllers: [LanguagesController],
	providers: [...QueryHandlers],
})
export class LanguagesModule {}
