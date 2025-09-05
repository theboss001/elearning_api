export interface FeatureToggleConfig {
  feature: string;
  scope: 'global' | 'local';
  enabled: boolean;
  state: 'beta' | 'stable' | 'deprecated';
  description?: string;
}

export interface IFeaturesToggleConfig<
  T extends Record<string, FeatureToggleConfig> = Record<
    string,
    FeatureToggleConfig
  >,
> {
  features: T;
}

export interface IFeaturesToggleValidationSchema {
  FEATURES: Record<string, FeatureToggleConfig>;
  SCOPE: 'global' | 'local';
  ENABLED: boolean;
  DESCRIPTION: string;
  STATE: 'beta' | 'stable' | 'deprecated';
}

export interface IFeaturesToggleConfigService<T extends IFeaturesToggleConfig> {
  getFeature(feature: T['features']): T['features'][keyof T['features']];

  getFeatureByScope(
    feature: T['features'],
    scope: T['features'][keyof T['features']]['scope'],
  ): FeatureToggleConfig | null;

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
  ): FeatureToggleConfig[];

  getFeaturesByEnabled(
    enabled: T['features'][keyof T['features']]['enabled'],
  ): FeatureToggleConfig[];

  getFeaturesByScopeAndEnabled(
    scope: T['features'][keyof T['features']]['scope'],
    enabled: T['features'][keyof T['features']]['enabled'],
  ): FeatureToggleConfig[];

  getFeaturesByState(
    state: T['features'][keyof T['features']]['state'],
  ): FeatureToggleConfig[];
}
