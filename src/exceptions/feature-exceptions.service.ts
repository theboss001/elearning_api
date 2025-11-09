import { HttpExceptionOptions, HttpStatus, Injectable } from '@nestjs/common';
import {
	FeatureErrorCode,
	FeatureErrorCodes,
	FeatureTranslationKeys,
} from '@utils/feature-constants';
import { IFeatureExceptions } from '@interfaces/features';
import { ApplicationException } from './application.exception';

@Injectable()
export class FeatureExceptionsService implements IFeatureExceptions {
	private throwApplicationException(
		status: HttpStatus,
		defaultKey: FeatureErrorCode,
		args: Record<string, unknown>,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		throw new ApplicationException({
			status,
			message: message || FeatureTranslationKeys[defaultKey],
			code: defaultKey,
			args,
			lang,
			options,
			context: args,
		});
	}

	featureDisabledException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.FORBIDDEN,
			FeatureErrorCodes.FEATURE_DISABLED,
			{ feature: featureKey },
			message,
			options,
			lang,
		);
	}

	featureScopeException(
		featureKey: string,
		scope: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.FORBIDDEN,
			FeatureErrorCodes.FEATURE_SCOPE_DENIED,
			{ feature: featureKey, scope },
			message,
			options,
			lang,
		);
	}

	featureStateException(
		featureKey: string,
		currentState: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.BAD_REQUEST,
			FeatureErrorCodes.FEATURE_INVALID_STATE,
			{ feature: featureKey, state: currentState },
			message,
			options,
			lang,
		);
	}

	featurePermissionException(
		featureKey: string,
		requiredPermission: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.UNAUTHORIZED,
			FeatureErrorCodes.FEATURE_PERMISSION_DENIED,
			{ feature: featureKey, permission: requiredPermission },
			message,
			options,
			lang,
		);
	}

	featureValidationException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.BAD_REQUEST,
			FeatureErrorCodes.FEATURE_VALIDATION_ERROR,
			{ feature: featureKey },
			message,
			options,
			lang,
		);
	}

	featureConfigurationException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.BAD_REQUEST,
			FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR,
			{ feature: featureKey },
			message,
			options,
			lang,
		);
	}

	featureNotFoundException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.NOT_FOUND,
			FeatureErrorCodes.FEATURE_NOT_FOUND,
			{ feature: featureKey },
			message,
			options,
			lang,
		);
	}

	noFeaturesDefinedException(
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.NOT_FOUND,
			FeatureErrorCodes.NO_FEATURES_DEFINED,
			{},
			message,
			options,
			lang,
		);
	}

	featureAlreadyExistsException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.CONFLICT,
			FeatureErrorCodes.FEATURE_ALREADY_EXISTS,
			{ feature: featureKey },
			message,
			options,
			lang,
		);
	}

	invalidKeyFormat(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwApplicationException(
			HttpStatus.BAD_REQUEST,
			FeatureErrorCodes.INVALID_KEY_FORMAT,
			{ feature: featureKey },
			message,
			options,
			lang,
		);
	}
}
