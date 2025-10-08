import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetFeatureQuery } from '../../queries/get-feature.query';
import { FeaturesRepository } from '@repositories/features-repository';
import { IFeatureToggleConfig } from '@interfaces/features-toggle';
import { Scope, State, FeatureType } from '@app-types/feature-toggle';

@QueryHandler(GetFeatureQuery)
export class GetFeatureHandler implements IQueryHandler<GetFeatureQuery, IFeatureToggleConfig | undefined> {
	constructor(private readonly featuresRepository: FeaturesRepository) {}

	async execute(query: GetFeatureQuery): Promise<IFeatureToggleConfig | undefined> {
		const entity = await this.featuresRepository.getFeatureByKey(query.key);
		if (!entity) return undefined;
		return {
			feature: entity.key,
			scope: entity.scope as Scope,
			state: entity.state as State,
			type: entity.type as FeatureType,
			enabled: entity.enabled,
			description: entity.description,
		};
	}
}
