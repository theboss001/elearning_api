import { Module } from '@nestjs/common';
import { AppConfigService } from './config.service';
import { EnvironmentModule } from './environment-config/environment.module';
import { DatabaseModule } from './database-config/database-config.module';
import {
  ImportsType,
  ProvidersType,
  ExportsType,
} from '@app-types/app-modules';
import { APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ConfigModule } from '@nestjs/config';
import { environmentConfig } from './environment-config/environment.config';
import { databaseConfig } from './database-config/database.config';
import { featuresToogleConfig } from './features-toogle/features-toogle.config';
import { FeaturesToogleModule } from './features-toogle/features-toogle.module';

export const AppConfigModuleProviders: ProvidersType = [
  {
    provide: APP_PIPE,
    useClass: ValidationPipe,
  },
  {
    provide: AppProvidersTokens.APP_CONFIG_SERVICE,
    useClass: AppConfigService,
  },
];

export const AppConfigModuleImports: ImportsType = [
  EnvironmentModule,
  DatabaseModule,
  FeaturesToogleModule,
  ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: ['.env.development', '.env.local', '.env'],
    cache: true,
    validationOptions: {
      allowUnknown: true,
      abortEarly: true,
    },
    expandVariables: true,
    ignoreEnvFile: false,
    validatePredefined: false,
    skipProcessEnv: false,
    load: [environmentConfig, databaseConfig, featuresToogleConfig],
  }),
];

export const AppConfigModuleExports: ExportsType = [
  AppProvidersTokens.APP_CONFIG_SERVICE,
];

@Module({
  providers: [...AppConfigModuleProviders],
  imports: [...AppConfigModuleImports],
  exports: [...AppConfigModuleExports],
})
export class AppConfigModule {}
