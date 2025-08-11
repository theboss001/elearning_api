import { APP_ENVIRONMENT, NODE_ENVIRONMENT } from '@enums/app-environment';

export interface IAppEnvironment {
  node_env: NODE_ENVIRONMENT;
  app_port: number;
  app_env: APP_ENVIRONMENT;
  app_name: string;
  app_description?: string;
  app_version?: string;
  app_author?: string;
  app_license?: string;
  app_copyright?: string;
  app_contact?: string;
}

export interface IAppValidationSchema {
  APP_PORT: number;
  NODE_ENV: NODE_ENVIRONMENT;
  APP_ENV: APP_ENVIRONMENT;
  APP_NAME: string;
  APP_DESCRIPTION?: string;
  APP_VERSION?: string;
  APP_AUTHOR?: string;
  APP_LICENSE?: string;
  APP_COPYRIGHT?: string;
  APP_CONTACT?: string;
}

export interface IAppEnvironmentConfigService<T extends IAppEnvironment> {
  getNodeEnv(): T['node_env'];
  getAppPort(): T['app_port'];
  getAppEnv(): T['app_env'];
  getAppName(): T['app_name'];
  getAppDescription(): T['app_description'];
  getAppVersion(): T['app_version'];
  getAppAuthor(): T['app_author'];
  getAppLicense(): T['app_license'];
  getAppCopyright(): T['app_copyright'];
  getAppContact(): T['app_contact'];
}
