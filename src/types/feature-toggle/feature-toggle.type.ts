import { FeatureToggleConfig } from '@interfaces/features-toggle';

/**
 * Feature toggle scope
 */
export type Scope = 'global' | 'local' | 'user_level';

/**
 * State of the feature
 */
export type State = 'alpha' | 'beta' | 'deprecated' | 'stable';

/**
 * Feature toggle map
 */
export type FeatureMap = Record<string, FeatureToggleConfig>;
