import { HttpExceptionOptions } from '@nestjs/common';

/**
 * Interface for feature-specific exceptions that integrate with the I18n layer
 */
export interface IFeatureExceptions {
	/**
	 * Throw when no features are found in the system
	 * @param message - The message to be translated or used as is<
	 * @param options - Optons to be passed to the exception
	 * @param lang - language to translate the message into
	 */
	noFeaturesDefinedException(
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when a specific feature is not found
	 * @param featureKey - The requested feature key
	 * @param message - The message to be translated or used as is
	 * @param options - the option to be passed to the exception
	 * @param lang - language to translate the message into
	 */
	featureNotFoundException(
		featureKey: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when a feature is disabled or not available
	 * @param featureKey - The feature that was accessed
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	featureDisabledException(
		featureKey: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when a feature is not available in the user's scope (country, region, etc.)
	 * @param featureKey - The feature that was accessed
	 * @param scope - The scope that was denied
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	featureScopeException(
		featureKey: string,
		scope: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when a feature is in an invalid state (deprecated, removed, etc.)
	 * @param featureKey - The feature that was accessed
	 * @param currentState - The current state of the feature
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	featureStateException(
		featureKey: string,
		currentState: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when user doesn't have permission to access a feature
	 * @param featureKey - The feature that was accessed
	 * @param requiredPermission - The permission required
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	featurePermissionException(
		featureKey: string,
		requiredPermission: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when feature validation fails due to system error
	 * @param featureKey - The feature that was accessed
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	featureValidationException(
		featureKey: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when feature configuration is invalid or missing
	 * @param featureKey - The feature that was accessed
	 * @param message - Translation key or custom message
	 * @param options - Additional exception options
	 * @param lang - Language for translation
	 */
	featureConfigurationException(
		featureKey: string,
		message: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	/**
	 * Throw when trying to create a feature that already exists
	 * @param featureKey - The feature key that already exists
	 * @param message - The message to be translated or used as is
	 * @param options - The options to be passed to the exception
	 * @param lang - Language for translation
	 */
	featureAlreadyExistsException(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;

	invalidKeyFormat(
		featureKey: string,
		message?: string,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): Promise<void>;
}
