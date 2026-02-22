import { ActivityLogModule } from '@app/activity-log';
import { CountriesModule } from '@app/countries';
import { FeaturesModule } from '@app/features';
import { InstructorsModule } from '@app/instructors';
import { LanguagesModule } from '@app/languages';
import { PaymentMethodsModule } from '@app/payment-methods';
import { TaxesModule } from '@app/taxes';
import { UsersModule } from '@app/users';
import { AuthModule } from '@common/auth/auth.module';
import { EmailModule } from '@common/email';
import { AppConfigModule } from '@config/config.module';
import { DatabaseConfigModule } from '@config/database-config/database-config.module';
import { DatabaseConfigService } from '@config/database-config/database-config.service';
import { EnvironmentConfigModule } from '@config/environment-config';
import { I18nConfigModule } from '@config/i18n';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppFiltersModule } from '@filters/filters.module';
import { GuardsModule } from '@guards/guards.module';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RepositoriesModule } from '@repositories/repositories.module';
import { SentryModule } from '@sentry/nestjs/setup';
import { AppTranslationModule } from '@services/i18n';
import { AppProvidersTokens } from '@utils/app-constants';
import { AppService } from './app.service';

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
	controllers: [],
	providers: [AppService],
})
export class AppModule {}
