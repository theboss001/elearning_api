import { validateEnvironment } from './environment-validation';
import { validateDatabase } from './database-validation';
import { validateFeaturesToggle } from './feature-validation';
import { validateEmailProvider } from './email-provider-validation';
import { validateJwt } from './jwt-validation';
import { validateApiConsumersConfig } from './api-consumers';
import {
	IAppEnvironment,
	IJwtConfig,
	IEmailProviderConfig,
	IAppApiConsumersEnvironmentConfig,
	IApiConsumersConfig,
	IAppApiKeyEnvironmentConfig,
	IApiKeyConfig,
} from '@interfaces/app-environment';
import { IDatabaseConfig } from '@interfaces/database-config';
import { IFeaturesToggleConfig } from '@interfaces/features';
import { validateApiKey } from './api-key';

export * from './environment-validation';
export * from './database-validation';
export * from './feature-validation';
export * from './email-provider-validation';
export * from './jwt-validation';
export * from './api-consumers';
export * from './api-key';

export class AppConfigValidators {
	environment: typeof validateEnvironment;
	database: typeof validateDatabase;
	featuresToggle: typeof validateFeaturesToggle;
	jwt: typeof validateJwt;
	emailProvider: typeof validateEmailProvider;
	apiConsumers: typeof validateApiConsumersConfig;
	apiKey: typeof validateApiKey;

	constructor() {
		this.environment = validateEnvironment;
		this.database = validateDatabase;
		this.featuresToggle = validateFeaturesToggle;
		this.jwt = validateJwt;
		this.emailProvider = validateEmailProvider;
		this.apiConsumers = validateApiConsumersConfig;
		this.apiKey = validateApiKey;
	}

	/**
	 * Validate the config
	 * @param config - The config to validate
	 * @returns The validated config
	 */
	validate(config: Record<string, unknown>) {
		this.validateEnvironment(config);
		this.validateDatabase(config);
		this.validateFeaturesToggle(config);
		this.validateJwt(config);
		this.validateEmailProvider(config);
		this.validateApiConsumersConfig(config);
		this.validateApiKey(config);

		return {
			environment: this.environment(config),
			database: this.database(config),
			featuresToggle: this.featuresToggle(config),
			jwt: this.jwt(config),
			emailProvider: this.emailProvider(config),
			apiConsumers: this.apiConsumers(config),
			apiKey: this.apiKey(config),
		};
	}

	/**
	 * Validate the environment config
	 * @param config - The config to validate
	 * @returns The validated config
	 */
	validateEnvironment(config: Record<string, unknown>): IAppEnvironment {
		return this.environment(config) as unknown as IAppEnvironment;
	}

	/**
	 * Validate the database config
	 * @param config - The config to validate
	 * @returns The validated config
	 */
	validateDatabase(config: Record<string, unknown>): IDatabaseConfig {
		return this.database(config) as unknown as IDatabaseConfig;
	}

	/**
	 * Validate the features toggle config
	 * @param config - The config to validate
	 * @returns The validated config
	 */
	validateFeaturesToggle(config: Record<string, unknown>): IFeaturesToggleConfig {
		return this.featuresToggle(config) as unknown as IFeaturesToggleConfig;
	}

	/**
	 * Validate the JWT config
	 * @param config - The config to validate
	 * @returns - the validated config
	 */
	validateJwt(config: Record<string, unknown>): IJwtConfig {
		return this.jwt(config);
	}

	/**
	 * Validate the email provider config
	 * @param config - The config to validate
	 * @returns - the validated config
	 */
	validateEmailProvider(config: Record<string, unknown>): IEmailProviderConfig {
		return this.emailProvider(config);
	}

	/**
	 * Validate the API consumers config
	 * @param config - The config to validate
	 * @returns - the validated config
	 */
	validateApiConsumersConfig(
		config: Record<string, unknown>,
	): IAppApiConsumersEnvironmentConfig<IApiConsumersConfig> {
		return this.apiConsumers(
			config,
		) as unknown as IAppApiConsumersEnvironmentConfig<IApiConsumersConfig>;
	}

	/**	 * Validate the API key config
	 * @param config - The config to validate
	 * @returns - the validated config
	 */
	validateApiKey(config: Record<string, unknown>): IAppApiKeyEnvironmentConfig<IApiKeyConfig> {
		return this.apiKey(config) as unknown as IAppApiKeyEnvironmentConfig<IApiKeyConfig>;
	}
}
