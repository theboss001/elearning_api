import { Module, ValidationPipe } from '@nestjs/common';
import { AppConfigService } from './config.service';
import { EnvironmentConfigModule } from './environment-config/environment-config.module';
import { DatabaseConfigModule } from './database-config/database-config.module';
import { ImportsType, ProvidersType } from '@app-types/app-modules';
import { APP_PIPE } from '@nestjs/core';
import { AppProvidersTokens } from '@utils/app-constants';
import { ConfigModule } from '@nestjs/config';
import { environmentConfig } from './environment-config/environment.config';
import { databaseConfig } from './database-config/database.config';
import { AppJwtConfig, AppJwtModule } from './app-jwt';
import { apiConsumersConfig } from './api-consumers-config';
import { emailProviderConfig } from './email-provider-config';
import { apiKeyConfig } from './api-key-config';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { ValidationError } from 'class-validator';

export const AppConfigModuleProviders: ProvidersType = [
	{
		provide: AppProvidersTokens.APP_CONFIG_SERVICE,
		useClass: AppConfigService,
	},
	{
		provide: APP_PIPE,
		useFactory: (exceptionsService: ExceptionsService) =>
			new ValidationPipe({
				transform: true,
				whitelist: true,
				forbidUnknownValues: false,
				exceptionFactory: (errors: ValidationError[]) => {
					const formattedErrors = errors.map(error => ({
						field: error.property,
						constraints: error.constraints,
						children: error.children?.length
							? error.children.map(child => ({
									field: child.property,
									constraints: child.constraints,
								}))
							: undefined,
					}));

					return exceptionsService.BadRequestException({
						key: 'common.validation.failed',
						errors: formattedErrors,
					});
				},
			}),
		inject: [AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE],
	},
];

export const AppConfigModuleImports: ImportsType = [
	EnvironmentConfigModule,
	DatabaseConfigModule,
	AppJwtModule,
	ExceptionsModule,
	ConfigModule.forRoot({
		isGlobal: true,
		envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
		cache: true,
		validationOptions: {
			allowUnknown: true,
			abortEarly: true,
		},
		expandVariables: true,
		ignoreEnvFile: false,
		validatePredefined: false,
		skipProcessEnv: false,
		load: [
			environmentConfig,
			databaseConfig,
			AppJwtConfig,
			apiConsumersConfig,
			emailProviderConfig,
			apiKeyConfig,
		],
	}),
];

export const AppConfigModuleExports = [AppProvidersTokens.APP_CONFIG_SERVICE];

@Module({
	providers: [...AppConfigModuleProviders],
	imports: [...AppConfigModuleImports],
	exports: [...AppConfigModuleExports],
})
export class AppConfigModule {}
