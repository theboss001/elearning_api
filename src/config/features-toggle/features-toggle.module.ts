import {
  ExportsType,
  ImportsType,
  ProvidersType,
} from '@app-types/app-modules';
import { AppProvidersTokens } from '@utils/app-constants';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { featuresToggleConfig } from './features-toggle.config';
import { FeaturesToggleConfigService } from './features-toggle.service';

export const FeaturesToogleModuleProviders: ProvidersType = [
  {
    provide: AppProvidersTokens.APP_FEATURES_TOGGLE_CONFIG_SERVICE,
    useClass: FeaturesToggleConfigService,
  },
];

export const FeaturesToogleModuleImports: ImportsType = [
  ConfigModule.forFeature(featuresToggleConfig),
];

export const FeaturesToogleModuleExports: ExportsType = [
  AppProvidersTokens.APP_FEATURES_TOGGLE_CONFIG_SERVICE,
];

@Module({
  imports: [...FeaturesToogleModuleImports],
  providers: [...FeaturesToogleModuleProviders],
  exports: [...FeaturesToogleModuleExports],
})
export class FeaturesToggleModule {}
