import { APP_ENVIRONMENT, NODE_ENVIRONMENT } from '@enums/app-environment';

export interface IAppEnvironment {
	nodeEnv: NODE_ENVIRONMENT;
	appPort: number;
	appEnv: APP_ENVIRONMENT;
	appName: string;
	appDescription?: string;
	appVersion?: string;
	appAuthor?: string;
	appLicense?: string;
	appCopyright?: string;
	appContact?: string;
}

export interface IAppValidationSchema extends IAppEnvironment {}

export interface IAppEnvironmentConfigService<T extends IAppEnvironment> {
	getNodeEnv(): T['nodeEnv'];
	getAppPort(): T['appPort'];
	getAppEnv(): T['appEnv'];
	getAppName(): T['appName'];
	getAppDescription(): T['appDescription'];
	getAppVersion(): T['appVersion'];
	getAppAuthor(): T['appAuthor'];
	getAppLicense(): T['appLicense'];
	getAppCopyright(): T['appCopyright'];
	getAppContact(): T['appContact'];
}

export interface IApiConsumersConfig {
	frontendBaseUrl?: string;
	adminDashboardUrl?: string;
}

export interface IApiConsumersValidationSchema extends IApiConsumersConfig {}

export interface IAppApiConsumersEnvironmentConfig<T extends IApiConsumersConfig> {
	getFrontendBaseUrl(): T['frontendBaseUrl'];
	getAdminDashboardUrl(): T['adminDashboardUrl'];
}

export interface IEmailProviderConfig {
	resendEmailFrom: string;
	resendApiKey: string;
	templatesDir: string;
}

export interface IEmailProviderValidationSchema extends IEmailProviderConfig {}

export interface IAppEmailProviderEnvironmentConfig<T extends IEmailProviderConfig> {
	getResendEmailFrom(): T['resendEmailFrom'];
	getResendApiKey(): T['resendApiKey'];
	getTemplatesDir(): T['templatesDir'];
}

export interface IJwtConfig {
	accessTokenSecret: string;
	refreshTokenSecret: string;
	emailVerificationTokenSecret: string;
	passwordResetTokenSecret: string;
	accessTokenExpiresIn: string;
	refreshTokenExpiresIn: string;
	emailVerificationTokenExpiresIn: string;
	passwordResetTokenExpiresIn: string;
}

export interface IJwtValidationSchema extends IJwtConfig {}

export interface IAppJwtEnvironmentConfig<T extends IJwtConfig> {
	getJwtAccessSecret(): T['accessTokenSecret'];
	getJwtRefreshSecret(): T['refreshTokenSecret'];
	getJwtEmailVerificationSecret(): T['emailVerificationTokenSecret'];
	getJwtPasswordResetSecret(): T['passwordResetTokenSecret'];
	getJwtAccessTokenExpiresIn(): T['accessTokenExpiresIn'];
	getJwtRefreshTokenExpiresIn(): T['refreshTokenExpiresIn'];
	getJwtEmailVerificationTokenExpiresIn(): T['emailVerificationTokenExpiresIn'];
	getJwtPasswordResetTokenExpiresIn(): T['passwordResetTokenExpiresIn'];
}

export interface IApiKeyConfig {
	internalApiKey: string;
}

export interface IApiKeyValidationSchema extends IApiKeyConfig {}

export interface IAppApiKeyEnvironmentConfig<T extends IApiKeyConfig> {
	getInternalApiKey(): T['internalApiKey'];
}
