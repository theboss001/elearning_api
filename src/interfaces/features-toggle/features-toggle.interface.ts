import { Scope, State, FeatureMap } from '@app-types/feature-toggle';

export interface FeatureToggleConfig {
	feature: string;
	scope: Scope;
	enabled: boolean;
	state: State;
	description?: string;
}

export interface IFeaturesToggleConfig {
	features: FeatureMap;
}

export interface IFeaturesToggleValidationSchema {
	FEATURES: FeatureMap;
	SCOPE: Scope;
	ENABLED: boolean;
	DESCRIPTION: string;
	STATE: State;
}

export interface IFeaturesToggle {
	getFeature(key: string): FeatureToggleConfig | undefined;

	getFeatureByScope(key: string, scope: Scope): FeatureToggleConfig | null;

	setFeature(key: string, enabled: boolean): void;

	setFeatureByScope(key: string, scope: Scope, enabled: boolean): void;

	deleteFeature(key: string): void;

	deleteFeatureByScope(key: string, scope: Scope): void;

	getFeatures(): FeatureMap;

	getFeaturesByScope(scope: Scope): FeatureToggleConfig[];

	getFeaturesByEnabled(enabled: boolean): FeatureToggleConfig[];

	getFeaturesByScopeAndEnabled(scope: Scope, enabled: boolean): FeatureToggleConfig[];

	getFeaturesByState(state: State): FeatureToggleConfig[];
}
