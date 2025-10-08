import { ImportsType, ProvidersType } from '@app-types/app-modules';
import { AppProvidersTokens } from '@utils/app-constants';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { RepositoriesModule } from '@repositories/repositories.module';
import { featuresToggleConfig } from './features-toggle.config';
import { FeaturesToggleConfigService } from './features-toggle.service';

export const FeaturesToogleModuleProviders: ProvidersType = [
	{
		provide: AppProvidersTokens.APP_FEATURES_TOGGLE_CONFIG_SERVICE,
		useClass: FeaturesToggleConfigService,
	},
];

export const FeaturesToogleModuleImports: ImportsType = [ConfigModule.forFeature(featuresToggleConfig), CqrsModule, RepositoriesModule];

export const FeaturesToogleModuleExports = [AppProvidersTokens.APP_FEATURES_TOGGLE_CONFIG_SERVICE];

@Module({
	imports: [...FeaturesToogleModuleImports],
	providers: [...FeaturesToogleModuleProviders],
	exports: [...FeaturesToogleModuleExports],
})
export class FeaturesToggleModule {}
