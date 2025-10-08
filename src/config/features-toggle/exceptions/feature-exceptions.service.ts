import { Injectable, HttpExceptionOptions } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { IFeatureExceptions } from '@interfaces/features-toggle/feature-exceptions.interface';
import { FeatureErrorCodes, FeatureExceptionTypes } from '@utils/feature-constants';

/**
 * Feature-specific exceptions that integrate with the I18n layer
 * Extends the base ExceptionsService to provide feature toggle specific error handling
 */
@Injectable()
export class FeatureExceptionsService implements IFeatureExceptions {
	constructor(
		private readonly baseExceptionsService: ExceptionsService,
		private readonly i18nService?: I18nService,
	) {}

	/**
	 * Throw when a feature is disabled or not available
	 */
	async FeatureDisabledException(featureKey: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void> {
		const translatedMessage = await this.translateFeatureMessage(message, { feature: featureKey }, lang);
		const enhancedOptions = this.enhanceOptions(options, {
			featureKey,
			errorCode: FeatureErrorCodes.FEATURE_DISABLED,
			errorType: FeatureExceptionTypes.FEATURE_DISABLED,
		});

		await this.baseExceptionsService.ForbiddenException(translatedMessage, enhancedOptions, lang);
	}

	/**
	 * Throw when a feature is not available in the user's scope
	 */
	async FeatureScopeException(featureKey: string, scope: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void> {
		const translatedMessage = await this.translateFeatureMessage(message, { feature: featureKey, scope }, lang);
		const enhancedOptions = this.enhanceOptions(options, {
			featureKey,
			scope,
			errorCode: FeatureErrorCodes.FEATURE_SCOPE_DENIED,
			errorType: FeatureExceptionTypes.FEATURE_SCOPE_DENIED,
		});

		await this.baseExceptionsService.ForbiddenException(translatedMessage, enhancedOptions, lang);
	}

	/**
	 * Throw when a feature is in an invalid state
	 */
	async FeatureStateException(featureKey: string, currentState: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void> {
		const translatedMessage = await this.translateFeatureMessage(message, { feature: featureKey, state: currentState }, lang);
		const enhancedOptions = this.enhanceOptions(options, {
			featureKey,
			currentState,
			errorCode: FeatureErrorCodes.FEATURE_INVALID_STATE,
			errorType: FeatureExceptionTypes.FEATURE_INVALID_STATE,
		});

		await this.baseExceptionsService.ForbiddenException(translatedMessage, enhancedOptions, lang);
	}

	/**
	 * Throw when user doesn't have permission to access a feature
	 */
	async FeaturePermissionException(featureKey: string, requiredPermission: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void> {
		const translatedMessage = await this.translateFeatureMessage(message, { feature: featureKey, permission: requiredPermission }, lang);
		const enhancedOptions = this.enhanceOptions(options, {
			featureKey,
			requiredPermission,
			errorCode: FeatureErrorCodes.FEATURE_PERMISSION_DENIED,
			errorType: FeatureExceptionTypes.FEATURE_PERMISSION_DENIED,
		});

		await this.baseExceptionsService.ForbiddenException(translatedMessage, enhancedOptions, lang);
	}

	/**
	 * Throw when feature validation fails due to system error
	 */
	async FeatureValidationException(featureKey: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void> {
		const translatedMessage = await this.translateFeatureMessage(message, { feature: featureKey }, lang);
		const enhancedOptions = this.enhanceOptions(options, {
			featureKey,
			errorCode: FeatureErrorCodes.FEATURE_VALIDATION_ERROR,
			errorType: FeatureExceptionTypes.FEATURE_VALIDATION_ERROR,
		});

		await this.baseExceptionsService.InternalServerErrorException(translatedMessage, enhancedOptions, lang);
	}

	/**
	 * Throw when feature configuration is invalid or missing
	 */
	async FeatureConfigurationException(featureKey: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void> {
		const translatedMessage = await this.translateFeatureMessage(message, { feature: featureKey }, lang);
		const enhancedOptions = this.enhanceOptions(options, {
			featureKey,
			errorCode: FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR,
			errorType: FeatureExceptionTypes.FEATURE_CONFIGURATION_ERROR,
		});

		await this.baseExceptionsService.InternalServerErrorException(translatedMessage, enhancedOptions, lang);
	}

	/**
	 * Translate feature-specific messages with variable substitution
	 */
	private async translateFeatureMessage(message: string, variables: Record<string, string>, lang?: string): Promise<string | Record<string, string | number | boolean>> {
		// If message looks like a translation key (contains dots or starts with feature.)
		if ((message.includes('.') || message.startsWith('features.')) && this.i18nService) {
			try {
				return await this.i18nService.translate(message, {
					lang: lang || 'en',
					args: variables,
				});
			} catch (error) {
				// If translation fails, return the original message with variables substituted
				return this.substituteVariables(message, variables);
			}
		}

		// If not a translation key, substitute variables directly
		return this.substituteVariables(message, variables);
	}

	/**
	 * Substitute variables in message string
	 */
	private substituteVariables(message: string, variables: Record<string, string>): string {
		let result = message;
		for (const [key, value] of Object.entries(variables)) {
			result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
			result = result.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), value);
		}
		return result;
	}

	/**
	 * Enhance options with feature-specific metadata
	 */
	private enhanceOptions(options: HttpExceptionOptions | string | undefined, metadata: Record<string, string | number | boolean>): unknown {
		if (typeof options === 'string') {
			return options;
		}

		// Create a new object that includes both the original options and our metadata
		const result: Record<string, unknown> = typeof options === 'object' ? { ...options } : {};
		result.featureMetadata = metadata;

		return result;
	}
}
