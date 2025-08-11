import { validateEnvironment } from './environment-validation';
import { validateDatabase } from './database-validation';
import { validateFeaturesToogle } from './feature-validation';
import { IAppEnvironment } from '@interfaces/app-environment';
import { IDatabaseConfig } from '@interfaces/database-config';
import { IFeaturesToogleConfig } from '@interfaces/features-toogle';

export * from './environment-validation';
export * from './database-validation';
export * from './feature-validation';

export class AppConfigValidators {
  environment: typeof validateEnvironment;
  database: typeof validateDatabase;
  featuresToogle: typeof validateFeaturesToogle;

  constructor() {
    this.environment = validateEnvironment;
    this.database = validateDatabase;
    this.featuresToogle = validateFeaturesToogle;
  }

  /**
   * Validate the config
   * @param config - The config to validate
   * @returns The validated config
   */
  validate(config: Record<string, unknown>) {
    this.validateEnvironment(config);
    this.validateDatabase(config);
    this.validateFeaturesToogle(config);

    return {
      environment: this.environment(config),
      database: this.database(config),
      featuresToogle: this.featuresToogle(config),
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
   * Validate the features toogle config
   * @param config - The config to validate
   * @returns The validated config
   */
  validateFeaturesToogle(
    config: Record<string, unknown>,
  ): IFeaturesToogleConfig {
    return this.featuresToogle(config) as unknown as IFeaturesToogleConfig;
  }
}
