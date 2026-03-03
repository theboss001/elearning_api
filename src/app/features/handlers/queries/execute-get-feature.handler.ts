import { State, FeatureType, Scope } from '@app-types/feature-toggle';
import { GetFeatureQuery } from '@app/features/queries';
import { IFeatureToggleConfig } from '@interfaces/features';
import { NotFoundException } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { FeaturesRepository } from '@repositories/features-repository';

@QueryHandler(GetFeatureQuery)
export class GetFeatureHandler implements IQueryHandler<
	GetFeatureQuery,
	IFeatureToggleConfig | undefined
> {
	constructor(private readonly featuresRepository: FeaturesRepository) {}

	async execute(query: GetFeatureQuery): Promise<IFeatureToggleConfig | undefined> {
		const entity = await this.featuresRepository.getFeatureByKey(query.key);
		if (!entity) {
			throw new NotFoundException(`Feature '${query.key}' not found`);
		}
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
