import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IFeaturesToggleConfig, FeatureToggleConfig, IFeaturesToggle } from '@interfaces/features-toggle';
import { FeatureMap, Scope, State } from '@app-types/feature-toggle';

export interface CompositeConfigServiceSchema extends IFeaturesToggleConfig {}

@Injectable()
export class FeaturesToggleConfigService implements IFeaturesToggle {
	constructor(private readonly configService: ConfigService<CompositeConfigServiceSchema>) {}
	getFeature(key: string): FeatureToggleConfig | undefined {
		throw new Error('Method not implemented.');
	}

	getFeatureByScope(key: string, scope: Scope): FeatureToggleConfig | null {
		throw new Error('Method not implemented.');
	}

	setFeature(key: string, enabled: boolean): void {
		throw new Error('Method not implemented.');
	}

	setFeatureByScope(key: string, scope: Scope, enabled: boolean): void {
		throw new Error('Method not implemented.');
	}

	deleteFeature(key: string): void {
		throw new Error('Method not implemented.');
	}

	deleteFeatureByScope(key: string, scope: Scope): void {
		throw new Error('Method not implemented.');
	}

	getFeatures(): FeatureMap {
		throw new Error('Method not implemented.');
	}

	getFeaturesByScope(scope: Scope): FeatureToggleConfig[] {
		throw new Error('Method not implemented.');
	}

	getFeaturesByEnabled(enabled: boolean): FeatureToggleConfig[] {
		throw new Error('Method not implemented.');
	}

	getFeaturesByScopeAndEnabled(scope: Scope, enabled: boolean): FeatureToggleConfig[] {
		throw new Error('Method not implemented.');
	}

	getFeaturesByState(state: State): FeatureToggleConfig[] {
		throw new Error('Method not implemented.');
	}
}
