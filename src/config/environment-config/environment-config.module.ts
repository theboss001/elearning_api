import { Module } from '@nestjs/common';
import { EnvironmentConfigService } from './environment-config.service';
import { ConfigModule } from '@nestjs/config';
import {
  ControllersType,
  ExportsType,
  ImportsType,
  ProvidersType,
} from '@app-types/app-modules';
import { environmentConfig } from './environment.config';
import { AppProvidersTokens } from '@utils/app-constants';

export const EnvironmentConfigImports: ImportsType = [
  ConfigModule.forFeature(environmentConfig),
];

export const EnvironmentConfigProviders: ProvidersType[] = [
  {
    provide: AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE,
    useClass: EnvironmentConfigService,
  },
];

export const EnvironmentConfigExports: ExportsType = [
  AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE,
];

export const EnvironmentConfigControllers: ControllersType[] = [];

@Module({
  providers: [...EnvironmentConfigProviders],
  imports: [...EnvironmentConfigImports],
  exports: [...EnvironmentConfigExports],
})
export class EnvironmentConfigModule {}
