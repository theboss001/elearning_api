import { Module } from '@nestjs/common';
import { EnvironmentConfigService } from './environment.service';
import { ConfigModule } from '@nestjs/config';
import {
  ControllersType,
  ExportsType,
  ImportsType,
  ProvidersType,
} from '@app-types/app-modules';
import { environmentConfig } from './environment.config';

export const EnvironmentConfigImports: ImportsType = [
  ConfigModule.forFeature(environmentConfig),
];

export const EnvironmentConfigProviders: ProvidersType[] = [
  EnvironmentConfigService,
];

export const EnvironmentConfigExports: ExportsType = [
  ...EnvironmentConfigProviders,
];

export const EnvironmentConfigControllers: ControllersType[] = [];

@Module({
  providers: [...EnvironmentConfigProviders],
  imports: [...EnvironmentConfigImports],
  exports: [...EnvironmentConfigExports],
})
export class EnvironmentModule {}
