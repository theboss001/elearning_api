import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfigService } from '@config/database-config/database-config.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { DatabaseConfigModule } from '@config/database-config/database-config.module';
import { CountriesModule } from '@modules/countries';
import { LanguagesModule } from '@modules/languages';
import { PaymentMethodsModule } from '@modules/payment-methods';
import { TaxesModule } from '@modules/taxes';
import { FeaturesModule } from '@modules/features/features.module';
import { InstructorsModule } from '@modules/instructors';
import { AppController } from '@controllers/app';
import { I18nConfigModule } from '@config/i18n';
import { AppTranslationModule } from '@services/i18n';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppFiltersModule } from '@filters/filters.module';
import { SentryModule } from '@sentry/nestjs/setup';
import { UsersModule } from '@modules/users';
import { AuthModule } from '@modules/auth/auth.module';
import { EmailModule } from '@modules/email';
import { ActivityLogModule } from '@modules/activity-log/activity-log.module';
import { RepositoriesModule } from '@repositories/repositories.module';
import { EnvironmentConfigModule } from '@config/environment-config';
import { GuardsModule } from '@guards/guards.module';
@Module({
	imports: [
		SentryModule.forRoot(),
		CqrsModule,
		AppConfigModule,
		GuardsModule,
		RepositoriesModule,
		EnvironmentConfigModule,
		I18nConfigModule,
		AppTranslationModule,
		ExceptionsModule,
		AppFiltersModule,
		TypeOrmModule.forRootAsync({
			imports: [DatabaseConfigModule],
			useFactory: (databaseConfigService: DatabaseConfigService) => {
				return databaseConfigService.typeOrmConfig;
			},
			inject: [AppProvidersTokens.APP_DATABASE_CONFIG_SERVICE],
		}),
		CountriesModule,
		LanguagesModule,
		TaxesModule,
		PaymentMethodsModule,
		FeaturesModule,
		InstructorsModule,
		UsersModule,
		AuthModule,
		EmailModule,
		ActivityLogModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
