import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IFeatureAccessConfig } from '@interfaces/features';
import { FeaturesRepository } from '@repositories/features-repository';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';
import { Scope, State, FeatureType } from '@app-types/feature-toggle';

export const FEATURE_ACCESS_METADATA_KEY = 'featureAccess';

@Injectable()
export class FeatureAccessGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly featuresRepository: FeaturesRepository,
		private readonly featureExceptions: FeatureExceptionsService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const config = this.reflector.get<IFeatureAccessConfig | undefined>(
			FEATURE_ACCESS_METADATA_KEY,
			context.getHandler(),
		);
		if (!config) return true;

		const request = context.switchToHttp().getRequest<{
			headers?: Record<string, string>;
			i18nLang?: string;
		}>();
		const acceptLanguage = request?.headers?.['accept-language'];
		const headerLang = acceptLanguage?.split(',')[0]?.toLowerCase().trim();
		const lang = (request?.i18nLang || headerLang || 'en').slice(0, 2);

		const entity = await this.featuresRepository.getFeatureByKey(config.feature);
		if (!entity) {
			await this.featureExceptions.featureNotFoundException(
				config.feature,
				undefined,
				undefined,
				lang,
			);
		}

		if (!entity.enabled) {
			await this.featureExceptions.featureDisabledException(
				config.feature,
				undefined,
				undefined,
				lang,
			);
		}

		if (config.scope && (entity.scope as Scope) !== config.scope) {
			await this.featureExceptions.featureScopeException(
				config.feature,
				String(config.scope),
				undefined,
				undefined,
				lang,
			);
		}

		if (config.allowedStates && !config.allowedStates.includes(entity.state as State)) {
			await this.featureExceptions.featureStateException(
				config.feature,
				String(entity.state),
				undefined,
				undefined,
				lang,
			);
		}

		if (
			config.allowedTypes &&
			!config.allowedTypes.includes(entity.type as FeatureType)
		) {
			// Type mismatch treated as validation/config issue
			await this.featureExceptions.featureValidationException(
				config.feature,
				'features.typeMismatch',
				undefined,
				lang,
			);
		}

		return true;
	}
}
