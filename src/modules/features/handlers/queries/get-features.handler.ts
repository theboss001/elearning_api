import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetFeaturesQuery } from '../../queries/get-features.query';
import { FeaturesRepository } from '@repositories/features-repository';
import { IFeatureToggleConfig } from '@interfaces/features';
import { Scope, State, FeatureType, FeatureMap } from '@app-types/feature-toggle';
import { FeatureEntity } from '@entities/feature.entity';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';

@QueryHandler(GetFeaturesQuery)
export class GetFeaturesHandler
	implements IQueryHandler<GetFeaturesQuery, FeatureMap | IFeatureToggleConfig[]>
{
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private featureExeption: FeatureExceptionsService,
	) {}

	private convert(e: FeatureEntity): IFeatureToggleConfig {
		return {
			feature: e.key,
			scope: e.scope as Scope,
			state: e.state as State,
			type: e.type as FeatureType,
			enabled: e.enabled,
			description: e.description,
		};
	}

	async execute(query: GetFeaturesQuery): Promise<FeatureMap | IFeatureToggleConfig[]> {
		const { scope, enabled, state, type, lang } = query;
		const map: FeatureMap = {};

		if (!scope && enabled === undefined && !state && !type) {
			const features = await this.featuresRepository.getAllFeatures();
			(Array.isArray(features) ? features : features.data).forEach(
				f => (map[f.key] = this.convert(f)),
			);
		}

		// Build dynamic filter
		if (scope && enabled !== undefined && state && type) {
			const result = await this.featuresRepository.getAllFeatures({
				scope: scope as ScopeEnum,
				enabled,
				state: state as StateEnum,
				type: type as FeatureTypeEnum,
			});
			(Array.isArray(result) ? result : result.data).map(
				r => (map[r.key] = this.convert(r)),
			);
		}

		if (scope && enabled !== undefined) {
			(
				await this.featuresRepository.getFeaturesByScopeAndEnabled(
					scope as ScopeEnum,
					enabled,
				)
			).map(f => (map[f.key] = this.convert(f)));
		}

		if (scope && state) {
			(
				await this.featuresRepository.getFeaturesByScopeAndState(
					scope as ScopeEnum,
					state as StateEnum,
				)
			).map(f => (map[f.key] = this.convert(f)));
		}

		if (scope && type) {
			(
				await this.featuresRepository.getFeaturesByScopeAndType(
					scope as ScopeEnum,
					type as FeatureTypeEnum,
				)
			).map(f => (map[f.key] = this.convert(f)));
		}

		if (scope) {
			(await this.featuresRepository.getFeaturesByScope(scope as ScopeEnum)).map(
				f => (map[f.key] = this.convert(f)),
			);
		}

		if (state) {
			(await this.featuresRepository.getFeaturesByState(state as StateEnum)).map(
				f => (map[f.key] = this.convert(f)),
			);
		}

		if (type) {
			(
				await this.featuresRepository.getFeaturesByType(
					type as FeatureTypeEnum,
				)
			).map(f => (map[f.key] = this.convert(f)));
		}

		if (Object.keys(map).length === 0) {
			await this.featureExeption.noFeaturesDefinedException(null, {}, lang);
			return;
		}

		return map;
	}
}
