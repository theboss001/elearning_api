import { HttpExceptionOptions } from '@nestjs/common';

/**
 * Interface for feature-specific exceptions that integrate with the I18n layer
 */
export interface IFeatureExceptions {
	/**
	 * Throw when a feature is disabled or not available
	 * @param featureKey - The feature that was accessed
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	FeatureDisabledException(featureKey: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void>;

	/**
	 * Throw when a feature is not available in the user's scope (country, region, etc.)
	 * @param featureKey - The feature that was accessed
	 * @param scope - The scope that was denied
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	FeatureScopeException(featureKey: string, scope: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void>;

	/**
	 * Throw when a feature is in an invalid state (deprecated, removed, etc.)
	 * @param featureKey - The feature that was accessed
	 * @param currentState - The current state of the feature
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	FeatureStateException(featureKey: string, currentState: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void>;

	/**
	 * Throw when user doesn't have permission to access a feature
	 * @param featureKey - The feature that was accessed
	 * @param requiredPermission - The permission required
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	FeaturePermissionException(featureKey: string, requiredPermission: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void>;

	/**
	 * Throw when feature validation fails due to system error
	 * @param featureKey - The feature that was accessed
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	FeatureValidationException(featureKey: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void>;

	/**
	 * Throw when feature configuration is invalid or missing
	 * @param featureKey - The feature that was accessed
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	FeatureConfigurationException(featureKey: string, message: string, options?: HttpExceptionOptions | string, lang?: string): Promise<void>;
}
