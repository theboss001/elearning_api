import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NamespacedConfigTokens } from '@enums/tokens';
import {
  IFeaturesToogleConfig,
  FeatureToogleConfig,
} from '@interfaces/features-toogle';

export interface CompositeConfigServiceSchema extends IFeaturesToogleConfig {}

@Injectable()
export class FeaturesToogleConfigService {
  private readonly featureBuilder: Record<string, FeatureToogleConfig> = {};

  constructor(
    private readonly configService: ConfigService<CompositeConfigServiceSchema>,
  ) {}
  deleteFeatureByScope(feature: string, scope: 'global' | 'local'): void {
    const featureConfig = this.getFeatureByScope(feature, scope);
    if (featureConfig) {
      delete this.featureBuilder[feature];
    }
  }

  getFeatures(): IFeaturesToogleConfig['features'] {
    return this.featureBuilder;
  }

  getFeaturesByScope(scope: 'global' | 'local'): FeatureToogleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.scope === scope,
    );
  }

  getFeaturesByEnabled(enabled: boolean): FeatureToogleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.enabled === enabled,
    );
  }

  getFeaturesByScopeAndEnabled(
    scope: 'global' | 'local',
    enabled: boolean,
  ): FeatureToogleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.scope === scope && feature.enabled === enabled,
    );
  }

  getFeaturesByState(
    state: 'beta' | 'stable' | 'deprecated',
  ): FeatureToogleConfig[] {
    return Object.values(this.featureBuilder).filter(
      (feature) => feature.state === state,
    );
  }

  getFeature(feature: string) {
    if (!this.featureBuilder[feature]) {
      this.featureBuilder[feature] =
        this.configService.get<FeatureToogleConfig>(
          `${NamespacedConfigTokens.FEATURES_TOOGLE}.features.${feature}`,
          {
            infer: true,
          },
        ) as FeatureToogleConfig;
    }
    return this.featureBuilder[feature];
  }

  getFeatureByScope(
    feature: string,
    scope: 'global' | 'local',
  ): FeatureToogleConfig | null {
    const featureConfig = this.getFeature(feature);
    if (featureConfig && featureConfig.scope === scope) {
      return featureConfig;
    }
    return null;
  }

  setFeature(feature: string, enabled: boolean) {
    this.getFeature(feature).enabled = enabled;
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
