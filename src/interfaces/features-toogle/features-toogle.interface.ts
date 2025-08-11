export interface FeatureToogleConfig {
  feature: string;
  scope: 'global' | 'local';
  enabled: boolean;
  state: 'beta' | 'stable' | 'deprecated';
  description?: string;
}

export interface IFeaturesToogleConfig<
  T extends Record<string, FeatureToogleConfig> = Record<
    string,
    FeatureToogleConfig
  >,
> {
  features: T;
}

export interface IFeaturesToogleValidationSchema {
  FEATURES: Record<string, FeatureToogleConfig>;
  SCOPE: 'global' | 'local';
  ENABLED: boolean;
  DESCRIPTION: string;
  STATE: 'beta' | 'stable' | 'deprecated';
}

export interface IFeaturesToogleConfigService<T extends IFeaturesToogleConfig> {
  getFeature(feature: T['features']): T['features'][keyof T['features']];

  getFeatureByScope(
    feature: T['features'],
    scope: T['features'][keyof T['features']]['scope'],
  ): FeatureToogleConfig | null;

  setFeature(
    feature: T['features'],
    enabled: T['features'][keyof T['features']]['enabled'],
  ): void;

  setFeatureByScope(
    feature: T['features'],
    scope: T['features'][keyof T['features']]['scope'],
    enabled: T['features'][keyof T['features']]['enabled'],
  ): void;

  deleteFeature(feature: T['features']): void;

  deleteFeatureByScope(
    feature: T['features'],
    scope: T['features'][keyof T['features']]['scope'],
  ): void;

  getFeatures(): T['features'];

  getFeaturesByScope(
    scope: T['features'][keyof T['features']]['scope'],
  ): FeatureToogleConfig[];

  getFeaturesByEnabled(
    enabled: T['features'][keyof T['features']]['enabled'],
  ): FeatureToogleConfig[];

  getFeaturesByScopeAndEnabled(
    scope: T['features'][keyof T['features']]['scope'],
    enabled: T['features'][keyof T['features']]['enabled'],
  ): FeatureToogleConfig[];

  getFeaturesByState(
    state: T['features'][keyof T['features']]['state'],
  ): FeatureToogleConfig[];
}
