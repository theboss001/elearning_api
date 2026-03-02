import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetFeatureQuery } from '../../queries/get-feature.query';
import { FeaturesRepository } from '@repositories/features-repository';
import { IFeatureToggleConfig } from '@interfaces/features';
import { Scope, State, FeatureType } from '@app-types/feature-toggle';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';
import { FeatureTranslationKeys, FeatureErrorCodes } from '@utils/feature-constants';

@QueryHandler(GetFeatureQuery)
export class GetFeatureHandler implements IQueryHandler<
	GetFeatureQuery,
	IFeatureToggleConfig | undefined
> {
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private readonly featureExceptions: FeatureExceptionsService,
	) {}

	async execute(query: GetFeatureQuery): Promise<IFeatureToggleConfig | undefined> {
		const entity = await this.featuresRepository.getFeatureByKey(query.key);
		if (!entity) {
			await this.featureExceptions.featureNotFoundException(
				query.key,
				FeatureTranslationKeys[FeatureErrorCodes.FEATURE_NOT_FOUND],
				undefined,
				query.lang,
			);
			return undefined;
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
