import { Scope, State, FeatureType, FeatureMap } from '@app-types/feature-toggle';

export interface IFeatureToggleConfig {
	/**
	 * The unique identifier for the feature.
	 */
	feature: string;

	/**
	 * The scope of the feature, e.g., 'user_level', 'region_level', 'country_level', 'global', 'random'.
	 */
	scope: Scope;

	/**
	 * The current state of the feature, e.g., 'deprecated', 'beta', 'stable', 'experimental', 'removed'.
	 */
	state: State;

	/**
	 * The type of the feature, e.g., 'permission', 'release', 'operational', 'infrastructure', 'ops_safety'.
	 */
	type: FeatureType;

	/**
	 * Indicates whether the feature is enabled or disabled.
	 */
	enabled: boolean;

	/**
	 * An optional description providing additional context about the feature.
	 */
	description?: string;
}

export interface IFeaturesToggleConfig {
	features: FeatureMap;
}

export interface IFeaturesToggleValidationSchema {
	FEATURES: FeatureMap;
	SCOPE: Scope;
	STATE: State;
	TYPE: FeatureType;
	ENABLED: boolean;
	DESCRIPTION?: string;
}

export interface IFeaturesToggle {
	/**
	 * Get a feature by its key.
	 * @param key - The feature key.
	 */
	getFeature(key: string): Promise<IFeatureToggleConfig | undefined>;

	/**
	 * Set a feature's enabled state, scope, and state, and an optional description.
	 * @param key - The feature key.
	 * @param scope - The scope to set.
	 * @param state - The state to set.
	 * @param enabled - The enabled state to set.
	 * @param description - An optional description for the feature.
	 */
	setFeature(
		key: string,
		scope: Scope,
		state: State,
		enabled: boolean,
		description?: string,
	): Promise<void>;

	/**
	 * Delete a feature by its key.
	 * @param key - The feature key.
	 */
	delete(key: string): Promise<void>;

	/**
	 * Update a feature by its key.
	 * @param key - The feature key.
	 * @param body - The updated feature configuration.
	 */
	update(key: string, body: Partial<IFeatureToggleConfig>): Promise<void>;

	/**
	 * Overloaded method to get features based on different criteria.
	 */
	getFeatures(): Promise<FeatureMap>;

	/**
	 * Get features by scope.
	 * @param scope - The scope to filter features by.
	 */
	getFeatures(scope: Scope): Promise<IFeatureToggleConfig[]>;

	/**
	 * Get features by type.
	 * @param type - The type to filter features by.
	 */
	getFeatures(type: FeatureType): Promise<IFeatureToggleConfig[]>;

	/**
	 * Get features by state.
	 * @param state - The state to filter features by.
	 */
	getFeatures(state: State): Promise<IFeatureToggleConfig[]>;

	/**
	 * Get features by scope and enabled status.
	 * @param scope - The scope to filter features by.
	 * @param enabled - The enabled status to filter features by.
	 */
	getFeatures(scope: Scope, enabled: boolean): Promise<IFeatureToggleConfig[]>;

	/**
	 * Get features by scope and state.
	 * @param scope - The scope to filter features by.
	 * @param state - The state to filter features by.
	 */
	getFeatures(scope: Scope, state: State): Promise<IFeatureToggleConfig[]>;

	/**
	 * Get features by scope and type.
	 * @param scope - The scope to filter features by.
	 * @param type - The type to filter features by.
	 */
	getFeatures(scope: Scope, type: FeatureType): Promise<IFeatureToggleConfig[]>;

	/**
	 * Get features by scope, enabled status, state, and type.
	 * @param scope - The scope to filter features by.
	 * @param enabled - The enabled status to filter features by.
	 * @param state - The state to filter features by.
	 * @param type - The type to filter features by.
	 */
	getFeatures(
		scope: Scope,
		enabled: boolean,
		state: State,
		type: FeatureType,
	): Promise<IFeatureToggleConfig[]>;
}
