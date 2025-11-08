import { IFeatureToggleConfig } from '@interfaces/features';

/**
 * Feature toggle scope
 * Defines the level at which a feature is applied.
 */
export type Scope = 'user_level' | 'region_level' | 'country_level' | 'global' | 'random';

/**
 * State of the feature
 * Indicates the lifecycle stage of the feature.
 */
export type State = 'deprecated' | 'beta' | 'stable' | 'experimental' | 'removed';

/**
 * Type of the feature
 * Represents the different categories a feature can belong to.
 */
export type FeatureType =
	| 'permission'
	| 'release'
	| 'operational'
	| 'infrastructure'
	| 'ops_safety';

/**
 * Feature toggle map
 * A mapping of feature names to their configurations.
 */
export type FeatureMap = Record<string, IFeatureToggleConfig>;
