import {
	Injectable,
	ForbiddenException,
	NotFoundException,
	BadRequestException,
	UnauthorizedException,
	HttpExceptionOptions,
	ConflictException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { FeatureErrorCodes, FeatureTranslationKeys } from '@utils/feature-constants';
import { IFeatureExceptions } from '@interfaces/features';

@Injectable()
export class FeatureExceptionsService implements IFeatureExceptions {
	constructor(private readonly i18n: I18nService) {}

	private async translate(
		key: string,
		args?: Record<string, unknown>,
		lang?: string,
	): Promise<string> {
		return (await this.i18n.translate(key, {
			args,
			lang,
		})) as unknown as string;
	}

	// no alias; implement only the camelCase method defined in the interface

	async featureDisabledException(
		featureKey: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_DISABLED];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey },
			lang,
		);
		throw new ForbiddenException(translated, options);
	}

	async featureScopeException(
		featureKey: string,
		scope: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_SCOPE_DENIED];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey, scope },
			lang,
		);
		throw new ForbiddenException(translated, options);
	}

	async featureStateException(
		featureKey: string,
		currentState: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_INVALID_STATE];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey, state: currentState },
			lang,
		);
		throw new BadRequestException(translated, options);
	}

	async featurePermissionException(
		featureKey: string,
		requiredPermission: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message ||
			FeatureTranslationKeys[FeatureErrorCodes.FEATURE_PERMISSION_DENIED];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey, permission: requiredPermission },
			lang,
		);
		throw new UnauthorizedException(translated, options);
	}

	async featureValidationException(
		featureKey: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message ||
			FeatureTranslationKeys[FeatureErrorCodes.FEATURE_VALIDATION_ERROR];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey },
			lang,
		);
		throw new BadRequestException(translated, options);
	}

	async featureConfigurationException(
		featureKey: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message ||
			FeatureTranslationKeys[FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey },
			lang,
		);
		throw new BadRequestException(translated, options);
	}

	async featureNotFoundException(
		featureKey: string,
		message?: string,
		options?: Record<string, unknown> | string,
		lang?: string,
	): Promise<never> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_NOT_FOUND];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey },
			lang,
		);
		throw new NotFoundException(translated, options);
	}

	async noFeaturesDefinedException(
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.NO_FEATURES_DEFINED];
		const translated = await this.translate(translationKey, {}, lang);

		throw new NotFoundException(translated, options);
	}

	async featureAlreadyExistsException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_ALREADY_EXISTS];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey },
			lang,
		);
		throw new ConflictException(translated, options);
	}

	async invalidKeyFormat(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void> {
		const translationKey =
			message || FeatureTranslationKeys[FeatureErrorCodes.INVALID_KEY_FORMAT];
		const translated = await this.translate(
			translationKey,
			{ feature: featureKey },
			lang,
		);
		throw new BadRequestException(translated, options);
	}
}
