import { APP_ENVIRONMENT, NODE_ENVIRONMENT } from '@enums/app-environment';
import {
	IAppEnvironment,
	IAppValidationSchema,
	IAppEnvironmentConfigService,
	IJwtValidationSchema,
	IJwtConfig,
	IAppJwtEnvironmentConfig,
	IApiConsumersValidationSchema,
	IAppApiConsumersEnvironmentConfig,
	IApiConsumersConfig,
	IEmailProviderValidationSchema,
	IAppEmailProviderEnvironmentConfig,
	IEmailProviderConfig,
	IApiKeyValidationSchema,
	IAppApiKeyEnvironmentConfig,
	IApiKeyConfig,
} from '@interfaces/app-environment';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface CompositeConfigServiceSchema
	extends IAppValidationSchema,
		IJwtValidationSchema,
		IApiConsumersValidationSchema,
		IEmailProviderValidationSchema,
		IApiKeyValidationSchema {}

@Injectable()
export class EnvironmentConfigService
	implements
		IAppEnvironmentConfigService<IAppEnvironment>,
		IAppJwtEnvironmentConfig<IJwtConfig>,
		IAppApiConsumersEnvironmentConfig<IApiConsumersConfig>,
		IAppEmailProviderEnvironmentConfig<IEmailProviderConfig>,
		IAppApiKeyEnvironmentConfig<IApiKeyConfig>
{
	constructor(private readonly configService: ConfigService<CompositeConfigServiceSchema>) {}

	getInternalApiKey(): string {
		return this.configService.get<string>(`apiKey.internalApiKey`, {
			infer: true,
		});
	}

	getTemplatesDir(): string {
		return this.configService.get<string>(`email.templatesDir`, {
			infer: true,
		});
	}

	getFrontendBaseUrl(): string {
		return this.configService.get<string>(`apiConsumersConfig.frontendBaseUrl`, {
			infer: true,
		});
	}

	getAdminDashboardUrl(): string {
		return this.configService.get<string>(`apiConsumersConfig.adminDashboardUrl`, {
			infer: true,
		});
	}

	getJwtAccessTokenExpiresIn(): string {
		return this.configService.get<string>(`jwt.accessTokenExpiresIn`, {
			infer: true,
		});
	}

	getJwtRefreshTokenExpiresIn(): string {
		return this.configService.get<string>(`jwt.refreshTokenExpiresIn`, {
			infer: true,
		});
	}

	getJwtEmailVerificationTokenExpiresIn(): string {
		return this.configService.get<string>(`jwt.emailVerificationTokenExpiresIn`, {
			infer: true,
		});
	}

	getJwtPasswordResetTokenExpiresIn(): string {
		return this.configService.get<string>(`jwt.passwordResetTokenExpiresIn`, {
			infer: true,
		});
	}

	getJwtAccessSecret(): string {
		return this.configService.get<string>(`jwt.accessTokenSecret`, {
			infer: true,
		});
	}

	getJwtRefreshSecret(): string {
		return this.configService.get<string>(`jwt.refreshTokenSecret`, {
			infer: true,
		});
	}

	getJwtEmailVerificationSecret(): string {
		return this.configService.get<string>(`jwt.emailVerificationSecret`, {
			infer: true,
		});
	}

	getJwtPasswordResetSecret(): string {
		return this.configService.get<string>(`jwt.passwordResetSecret`, {
			infer: true,
		});
	}

	getHost(): string {
		return this.configService.get<string>(`database.host`, {
			infer: true,
		});
	}

	getPort(): number {
		return this.configService.get<number>(`database.port`, {
			infer: true,
		});
	}

	getUsername(): string {
		return this.configService.get<string>(`database.username`, {
			infer: true,
		});
	}

	getPassword(): string {
		return this.configService.get<string>(`database.password`, {
			infer: true,
		});
	}

	getDatabase(): string {
		return this.configService.get<string>(`database.database`, {
			infer: true,
		});
	}

	getNodeEnv(): NODE_ENVIRONMENT {
		return this.configService.get<NODE_ENVIRONMENT>(`environment.nodeEnv`, {
			infer: true,
		}) as NODE_ENVIRONMENT;
	}

	getAppPort(): number {
		return this.configService.get<number>(`environment.appPort`, {
			infer: true,
		});
	}

	getAppEnv(): APP_ENVIRONMENT {
		return this.configService.get<APP_ENVIRONMENT>(`environment.appEnv`, {
			infer: true,
		}) as APP_ENVIRONMENT;
	}

	getAppName(): string {
		return this.configService.get<string>(`environment.appName`, {
			infer: true,
		});
	}

	getAppDescription(): string {
		return this.configService.get<string>(`environment.appDescription`, {
			infer: true,
		});
	}

	getAppVersion(): string {
		return this.configService.get<string>(`environment.appVersion`, {
			infer: true,
		});
	}

	getAppAuthor(): string {
		return this.configService.get<string>(`environment.appAuthor`, {
			infer: true,
		});
	}

	getAppLicense(): string {
		return this.configService.get<string>(`environment.appLicense`, {
			infer: true,
		});
	}

	getAppCopyright(): string {
		return this.configService.get<string>(`environment.appCopyright`, {
			infer: true,
		});
	}

	getAppContact(): string {
		return this.configService.get<string>(`environment.appContact`, {
			infer: true,
		});
	}

	getResendEmailFrom(): string {
		return this.configService.get<string>(`email.resendEmailFrom`, {
			infer: true,
		});
	}

	getResendApiKey(): string {
		return this.configService.get<string>(`email.resendApiKey`, {
			infer: true,
		});
	}
}
