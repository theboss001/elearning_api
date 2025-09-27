import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IFeaturesToggleConfig,
  FeatureToggleConfig,
} from '@interfaces/features-toggle';

export interface CompositeConfigServiceSchema extends IFeaturesToggleConfig {}

@Injectable()
export class FeaturesToggleConfigService {
  private readonly featureBuilder: Record<string, FeatureToggleConfig> = {};

  constructor(
    private readonly configService: ConfigService<CompositeConfigServiceSchema>,
  ) {}
  deleteFeatureByScope(feature: string, scope: 'global' | 'local'): void {
    const featureConfig = this.getFeatureByScope(feature, scope);
    if (featureConfig) {
      delete this.featureBuilder[feature];
    }
  }

  getFeatures(): IFeaturesToggleConfig['features'] {
    return this.featureBuilder;
  }

  getFeaturesByScope(scope: 'global' | 'local'): FeatureToggleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.scope === scope,
    );
  }

  getFeaturesByEnabled(enabled: boolean): FeatureToggleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.enabled === enabled,
    );
  }

  getFeaturesByScopeAndEnabled(
    scope: 'global' | 'local',
    enabled: boolean,
  ): FeatureToggleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.scope === scope && feature.enabled === enabled,
    );
  }

  getFeaturesByState(
    state: 'beta' | 'stable' | 'deprecated',
  ): FeatureToggleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.state === state,
    );
  }

  getFeature(feature: string) {
    if (!this.featureBuilder[feature]) {
      this.featureBuilder[feature] =
        this.configService.get<FeatureToggleConfig>(
          `featuresToggle.features.${feature}`,
          {
            infer: true,
          },
        ) as FeatureToggleConfig;
    }
    return this.featureBuilder[feature];
  }

  getFeatureByScope(
    feature: string,
    scope: 'global' | 'local',
  ): FeatureToggleConfig | null {
    const featureConfig = this.getFeature(feature);
    if (featureConfig && featureConfig.scope === scope) {
      return featureConfig;
    }
    return null;
  }

  setFeature(feature: string, enabled: boolean) {
    const featureConfig = this.getFeature(feature);
    if (featureConfig) {
      featureConfig.enabled = enabled;
    }
  }

  setFeatureByScope(
    feature: string,
    scope: 'global' | 'local',
    enabled: boolean,
  ) {
    const featureConfig = this.getFeatureByScope(feature, scope);
    if (featureConfig) {
      featureConfig.enabled = enabled;
    }
  }

  deleteFeature(feature: string) {
    delete this.featureBuilder[feature];
  }
}
