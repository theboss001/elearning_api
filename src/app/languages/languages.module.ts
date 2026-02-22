import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppTranslationModule } from '@services/i18n';
import { LanguagesController } from './languages.controller';
import { LanguagesService } from './languages.service';
import { EnvironmentConfigModule } from '@common/config';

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
