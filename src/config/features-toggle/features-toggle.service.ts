import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IFeaturesToggleConfig, IFeatureToggleConfig, IFeaturesToggle } from '@interfaces/features-toggle';
import { Scope, State, FeatureMap, FeatureType } from '@app-types/feature-toggle';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { CommandBus, QueryBus, EventBus } from '@nestjs/cqrs';
import { FeaturesRepository } from '@repositories/features-repository';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';
import { FeatureEntity } from '@entities/feature.entity';

export interface CompositeConfigServiceSchema extends IFeaturesToggleConfig {}

/**
 * Service to manage feature toggles.
 * Implements the IFeaturesToggle interface.
 * Provides methods to get, set, delete, and update feature toggles.
 * Utilizes configuration service, unit of work, repositories, and CQRS pattern.
 */
@Injectable()
export class FeaturesToggleConfigService implements IFeaturesToggle {
	private readonly logger: Logger = new Logger(FeaturesToggleConfigService.name);

	constructor(
		/**
		 * Configuration service to access application settings.
		 */
		private readonly configService: ConfigService<CompositeConfigServiceSchema>,
		/**
		 * Unit of work service to manage transactions.
		 */
		protected readonly unitOfWork: UnitOfWorkService,
		/**
		 * Repository for feature toggles.
		 */
		protected readonly featuresRepository: FeaturesRepository,
		/**
		 * Command bus to execute commands.
		 */
		protected readonly commandBus: CommandBus,
		/**
		 * Query bus to execute queries.
		 */
		protected readonly queryBus: QueryBus,
		/**
		 * Event bus to publish and subscribe to events.
		 */
		protected readonly eventBus: EventBus,
	) {}

	async getFeature(key: string): Promise<IFeatureToggleConfig | undefined> {
		const feature = await this.featuresRepository.getFeatureByKey(key);
		if (!feature) {
			return undefined;
		}

		return {
			feature: feature.key,
			scope: feature.scope as Scope,
			state: feature.state as State,
			type: feature.type as FeatureType,
			enabled: feature.enabled,
			description: feature.description,
		};
	}

	async setFeature(key: string, scope: Scope, state: State, enabled: boolean, description?: string): Promise<void> {
		await this.featuresRepository.upsertFeature(key, {
			scope: scope as ScopeEnum,
			state: state as StateEnum,
			type: FeatureTypeEnum.RELEASE, // Default type
			enabled,
			description,
		});
	}

	async delete(key: string): Promise<void> {
		const feature = await this.featuresRepository.getFeatureByKey(key);
		if (feature) {
			await this.featuresRepository.deleteById(feature.id);
		}
	}

	async update(key: string, body: Partial<IFeatureToggleConfig>): Promise<void> {
		const feature = await this.featuresRepository.getFeatureByKey(key);
		if (feature) {
			await this.featuresRepository.updateById(feature.id, {
				scope: body.scope as ScopeEnum,
				state: body.state as StateEnum,
				type: body.type as FeatureTypeEnum,
				enabled: body.enabled,
				description: body.description,
			});
		}
	}

	getFeatures(): Promise<FeatureMap>;
	getFeatures(scope: Scope): Promise<IFeatureToggleConfig[]>;
	getFeatures(type: FeatureType): Promise<IFeatureToggleConfig[]>;
	getFeatures(state: State): Promise<IFeatureToggleConfig[]>;
	getFeatures(scope: Scope, enabled: boolean): Promise<IFeatureToggleConfig[]>;
	getFeatures(scope: Scope, state: State): Promise<IFeatureToggleConfig[]>;
	getFeatures(scope: Scope, type: FeatureType): Promise<IFeatureToggleConfig[]>;
	getFeatures(scope: Scope, enabled: boolean, state: State, type: FeatureType): Promise<IFeatureToggleConfig[]>;
	async getFeatures(
		scopeOrTypeOrState?: Scope | FeatureType | State,
		enabledOrStateOrType?: boolean | State | FeatureType,
		stateOrType?: State | FeatureType,
		type?: FeatureType,
	): Promise<FeatureMap | IFeatureToggleConfig[]> {
		try {
			// If no parameters, return all features as a map
			if (!scopeOrTypeOrState && enabledOrStateOrType === undefined && !stateOrType && !type) {
				const features = await this.featuresRepository.getAllFeatures();
				const featureMap: FeatureMap = {};

				if (Array.isArray(features)) {
					features.forEach(feature => {
						featureMap[feature.key] = {
							feature: feature.key,
							scope: feature.scope as Scope,
							state: feature.state as State,
							type: feature.type as FeatureType,
							enabled: feature.enabled,
							description: feature.description,
						};
					});
				} else {
					// Handle paginated result
					features.data.forEach(feature => {
						featureMap[feature.key] = {
							feature: feature.key,
							scope: feature.scope as Scope,
							state: feature.state as State,
							type: feature.type as FeatureType,
							enabled: feature.enabled,
							description: feature.description,
						};
					});
				}

				return featureMap;
			}

			// Helper function to convert entity to interface
			const convertToInterface = (feature: FeatureEntity): IFeatureToggleConfig => ({
				feature: feature.key,
				scope: feature.scope as Scope,
				state: feature.state as State,
				type: feature.type as FeatureType,
				enabled: feature.enabled,
				description: feature.description,
			});

			// Handle different overload combinations
			if (scopeOrTypeOrState && enabledOrStateOrType !== undefined && stateOrType && type) {
				// getFeatures(scope: Scope, enabled: boolean, state: State, type: FeatureType)
				const scope = scopeOrTypeOrState as Scope;
				const enabled = enabledOrStateOrType as boolean;
				const state = stateOrType as State;
				const featureType = type as FeatureType;

				const features = await this.featuresRepository.getAllFeatures({
					scope: scope as ScopeEnum,
					enabled,
					state: state as StateEnum,
					type: featureType as FeatureTypeEnum,
				});

				const featureList = Array.isArray(features) ? features : features.data;
				return featureList.map(convertToInterface);
			}

			if (scopeOrTypeOrState && enabledOrStateOrType !== undefined && typeof enabledOrStateOrType === 'boolean') {
				// getFeatures(scope: Scope, enabled: boolean)
				const scope = scopeOrTypeOrState as Scope;
				const enabled = enabledOrStateOrType as boolean;

				const features = await this.featuresRepository.getFeaturesByScopeAndEnabled(scope as ScopeEnum, enabled);

				return features.map(convertToInterface);
			}

			if (scopeOrTypeOrState && enabledOrStateOrType && !stateOrType && !type) {
				// Could be getFeatures(scope: Scope, state: State) or getFeatures(scope: Scope, type: FeatureType)
				const scope = scopeOrTypeOrState as Scope;

				// Check if second parameter is a state or type
				const stateValues = Object.values(StateEnum);
				const typeValues = Object.values(FeatureTypeEnum);

				if (stateValues.includes(enabledOrStateOrType as StateEnum)) {
					// getFeatures(scope: Scope, state: State)
					const state = enabledOrStateOrType as State;
					const features = await this.featuresRepository.getFeaturesByScopeAndState(scope as ScopeEnum, state as StateEnum);
					return features.map(convertToInterface);
				} else if (typeValues.includes(enabledOrStateOrType as FeatureTypeEnum)) {
					// getFeatures(scope: Scope, type: FeatureType)
					const featureType = enabledOrStateOrType as FeatureType;
					const features = await this.featuresRepository.getFeaturesByScopeAndType(scope as ScopeEnum, featureType as FeatureTypeEnum);
					return features.map(convertToInterface);
				}
			}

			// Single parameter overloads
			if (scopeOrTypeOrState && !enabledOrStateOrType && !stateOrType && !type) {
				const scopeValues = Object.values(ScopeEnum);
				const stateValues = Object.values(StateEnum);
				const typeValues = Object.values(FeatureTypeEnum);

				if (scopeValues.includes(scopeOrTypeOrState as ScopeEnum)) {
					// getFeatures(scope: Scope)
					const features = await this.featuresRepository.getFeaturesByScope(scopeOrTypeOrState as ScopeEnum);
					return features.map(convertToInterface);
				} else if (stateValues.includes(scopeOrTypeOrState as StateEnum)) {
					// getFeatures(state: State)
					const features = await this.featuresRepository.getFeaturesByState(scopeOrTypeOrState as StateEnum);
					return features.map(convertToInterface);
				} else if (typeValues.includes(scopeOrTypeOrState as FeatureTypeEnum)) {
					// getFeatures(type: FeatureType)
					const features = await this.featuresRepository.getFeaturesByType(scopeOrTypeOrState as FeatureTypeEnum);
					return features.map(convertToInterface);
				}
			}

			// Default fallback - return empty array
			return [];
		} catch (error) {
			this.logger.error(`Error getting features: ${error.message}`, error.stack);
			throw error;
		}
	}
}
