import {
  ExportsType,
  ImportsType,
  ProvidersType,
} from '@app-types/app-modules';
import { AppProvidersTokens } from '@utils/app-constants';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { featuresToogleConfig } from './features-toogle.config';
import { FeaturesToogleConfigService } from './features-toogle.service';

export const FeaturesToogleModuleProviders: ProvidersType = [
  {
    provide: AppProvidersTokens.APP_FEATURES_TOOGLE_CONFIG_SERVICE,
    useClass: FeaturesToogleConfigService,
  },
];

export const FeaturesToogleModuleImports: ImportsType = [
  ConfigModule.forFeature(featuresToogleConfig),
];

export const FeaturesToogleModuleExports: ExportsType = [
  AppProvidersTokens.APP_FEATURES_TOOGLE_CONFIG_SERVICE,
];

@Module({
  imports: [...FeaturesToogleModuleImports],
  providers: [...FeaturesToogleModuleProviders],
  exports: [...FeaturesToogleModuleExports],
})
export class FeaturesToogleModule {}
