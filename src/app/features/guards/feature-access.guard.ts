import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IFeatureAccessConfig } from '@interfaces/features';
import { FeaturesRepository } from '@repositories/features-repository';
import { Scope, State, FeatureType } from '@app-types/feature-toggle';

export const FEATURE_ACCESS_METADATA_KEY = 'featureAccess';

@Injectable()
export class FeatureAccessGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly featuresRepository: FeaturesRepository,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const config = this.reflector.get<IFeatureAccessConfig | undefined>(
			FEATURE_ACCESS_METADATA_KEY,
			context.getHandler(),
		);
		if (!config) return true;

		const entity = await this.featuresRepository.getFeatureByKey(config.feature);
		if (!entity) {
			throw new NotFoundException(`Feature '${config.feature}' not found`);
		}

		if (!entity.enabled) {
			throw new ForbiddenException(`Feature '${config.feature}' is disabled`);
		}

		if (config.scope && (entity.scope as Scope) !== config.scope) {
			throw new ForbiddenException(
				`Feature '${config.feature}' scope does not match required scope '${config.scope}'`,
			);
		}

		if (config.allowedStates && !config.allowedStates.includes(entity.state as State)) {
			throw new ForbiddenException(
				`Feature '${config.feature}' is in an invalid state '${entity.state}'`,
			);
		}

		if (config.allowedTypes && !config.allowedTypes.includes(entity.type as FeatureType)) {
			throw new ForbiddenException(
				`Feature '${config.feature}' type does not match allowed types`,
			);
		}

		return true;
	}
}
