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
