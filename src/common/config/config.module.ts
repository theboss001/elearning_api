import { ProvidersType, ImportsType } from '@app-types/app-modules';
import { ValidationPipe, BadRequestException, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { AppProvidersTokens } from '@utils/app-constants';
import { ValidationError } from 'class-validator';
import { apiConsumersConfig } from './api-consumers-config';
import { apiKeyConfig } from './api-key-config';
import { AppJwtModule, AppJwtConfig } from './app-jwt';
import { AppConfigService } from './config.service';
import { databaseConfig } from './database-config';
import { DatabaseConfigModule } from './database-config/database-config.module';
import { emailProviderConfig } from './email-provider-config';
import { EnvironmentConfigModule, environmentConfig } from './environment-config';

export const AppConfigModuleProviders: ProvidersType = [
	{
		provide: AppProvidersTokens.APP_CONFIG_SERVICE,
		useClass: AppConfigService,
	},
	{
		provide: APP_PIPE,
		useFactory: () =>
			new ValidationPipe({
				transform: true,
				whitelist: true,
				forbidUnknownValues: true,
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

					return new BadRequestException({
						message: 'Validation failed',
						errors: formattedErrors,
					});
				},
			}),
	},
];

export const AppConfigModuleImports: ImportsType = [
	EnvironmentConfigModule,
	DatabaseConfigModule,
	AppJwtModule,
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
