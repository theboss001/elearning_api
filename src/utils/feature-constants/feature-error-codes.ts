/**
 * Feature error codes for consistent error handling
 */
export const FeatureErrorCodes = {
	FEATURE_DISABLED: 'FEATURE_DISABLED',
	FEATURE_SCOPE_DENIED: 'FEATURE_SCOPE_DENIED',
	FEATURE_INVALID_STATE: 'FEATURE_INVALID_STATE',
	FEATURE_PERMISSION_DENIED: 'FEATURE_PERMISSION_DENIED',
	FEATURE_VALIDATION_ERROR: 'FEATURE_VALIDATION_ERROR',
	FEATURE_CONFIGURATION_ERROR: 'FEATURE_CONFIGURATION_ERROR',
	FEATURE_NOT_FOUND: 'FEATURE_NOT_FOUND',
	FEATURE_TYPE_MISMATCH: 'FEATURE_TYPE_MISMATCH',
	FEATURE_COUNTRY_RESTRICTED: 'FEATURE_COUNTRY_RESTRICTED',
	FEATURE_REGION_RESTRICTED: 'FEATURE_REGION_RESTRICTED',
	FEATURE_USER_LEVEL_RESTRICTED: 'FEATURE_USER_LEVEL_RESTRICTED',
	NO_FEATURES_DEFINED: 'NO_FEATURES_DEFINED',
	FEATURE_ALREADY_EXISTS: 'FEATURE_ALREADY_EXISTS',
	INVALID_KEY_FORMAT: 'INVALID_KEY_FORMAT',
} as const;

/**
 * Feature error code type for type safety
 */
export type FeatureErrorCode = (typeof FeatureErrorCodes)[keyof typeof FeatureErrorCodes];

/**
 * Feature exception types mapped to error codes
 */
export const FeatureExceptionTypes = {
	[FeatureErrorCodes.FEATURE_DISABLED]: 'FeatureDisabledException',
	[FeatureErrorCodes.FEATURE_SCOPE_DENIED]: 'FeatureScopeException',
	[FeatureErrorCodes.FEATURE_INVALID_STATE]: 'FeatureStateException',
	[FeatureErrorCodes.FEATURE_PERMISSION_DENIED]: 'FeaturePermissionException',
	[FeatureErrorCodes.FEATURE_VALIDATION_ERROR]: 'FeatureValidationException',
	[FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR]: 'FeatureConfigurationException',
	[FeatureErrorCodes.FEATURE_NOT_FOUND]: 'FeatureNotFoundException',
	[FeatureErrorCodes.NO_FEATURES_DEFINED]: 'NoFeaturesDefinedException',
	[FeatureErrorCodes.FEATURE_TYPE_MISMATCH]: 'FeatureTypeMismatchException',
	[FeatureErrorCodes.FEATURE_COUNTRY_RESTRICTED]: 'FeatureScopeException',
	[FeatureErrorCodes.FEATURE_REGION_RESTRICTED]: 'FeatureScopeException',
	[FeatureErrorCodes.FEATURE_USER_LEVEL_RESTRICTED]: 'FeaturePermissionException',
	[FeatureErrorCodes.FEATURE_ALREADY_EXISTS]: 'FeatureAlreadyExistsException',
	[FeatureErrorCodes.INVALID_KEY_FORMAT]: 'InvalidKeyFormatException',
} as const;

/**
 * Feature translation keys mapped to error codes
 */
export const FeatureTranslationKeys = {
	[FeatureErrorCodes.FEATURE_DISABLED]: 'common.features.disabled',
	[FeatureErrorCodes.FEATURE_SCOPE_DENIED]: 'common.features.scopeDenied',
	[FeatureErrorCodes.FEATURE_INVALID_STATE]: 'common.features.stateInvalid',
	[FeatureErrorCodes.FEATURE_PERMISSION_DENIED]: 'common.features.permissionDenied',
	[FeatureErrorCodes.FEATURE_VALIDATION_ERROR]: 'common.features.validationError',
	[FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR]: 'common.features.configurationError',
	[FeatureErrorCodes.FEATURE_NOT_FOUND]: 'common.features.notFound',
	[FeatureErrorCodes.NO_FEATURES_DEFINED]: 'common.features.noFeaturesDefined',
	[FeatureErrorCodes.FEATURE_TYPE_MISMATCH]: 'common.features.typeMismatch',
	[FeatureErrorCodes.FEATURE_COUNTRY_RESTRICTED]: 'common.features.countryRestricted',
	[FeatureErrorCodes.FEATURE_REGION_RESTRICTED]: 'common.features.regionRestricted',
	[FeatureErrorCodes.FEATURE_USER_LEVEL_RESTRICTED]: 'common.features.userLevelRestricted',
	[FeatureErrorCodes.FEATURE_ALREADY_EXISTS]: 'common.features.alreadyExists',
	[FeatureErrorCodes.INVALID_KEY_FORMAT]: 'common.features.invalidKeyFormat',
} as const;

/**
 * Feature error severity levels
 */
export const FeatureErrorSeverity = {
	LOW: 'low',
	MEDIUM: 'medium',
	HIGH: 'high',
	CRITICAL: 'critical',
} as const;

export type FeatureErrorSeverityLevel =
	(typeof FeatureErrorSeverity)[keyof typeof FeatureErrorSeverity];

/**
 * Error severity mapping for different error codes
 */
export const FeatureErrorSeverityMap = {
	[FeatureErrorCodes.FEATURE_DISABLED]: FeatureErrorSeverity.MEDIUM,
	[FeatureErrorCodes.FEATURE_SCOPE_DENIED]: FeatureErrorSeverity.MEDIUM,
	[FeatureErrorCodes.FEATURE_INVALID_STATE]: FeatureErrorSeverity.HIGH,
	[FeatureErrorCodes.FEATURE_PERMISSION_DENIED]: FeatureErrorSeverity.HIGH,
	[FeatureErrorCodes.FEATURE_VALIDATION_ERROR]: FeatureErrorSeverity.CRITICAL,
	[FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR]: FeatureErrorSeverity.CRITICAL,
	[FeatureErrorCodes.FEATURE_NOT_FOUND]: FeatureErrorSeverity.MEDIUM,
	[FeatureErrorCodes.NO_FEATURES_DEFINED]: FeatureErrorSeverity.LOW,
	[FeatureErrorCodes.FEATURE_TYPE_MISMATCH]: FeatureErrorSeverity.MEDIUM,
	[FeatureErrorCodes.FEATURE_COUNTRY_RESTRICTED]: FeatureErrorSeverity.LOW,
	[FeatureErrorCodes.FEATURE_REGION_RESTRICTED]: FeatureErrorSeverity.LOW,
	[FeatureErrorCodes.FEATURE_USER_LEVEL_RESTRICTED]: FeatureErrorSeverity.MEDIUM,
	[FeatureErrorCodes.FEATURE_ALREADY_EXISTS]: FeatureErrorSeverity.HIGH,
	[FeatureErrorCodes.INVALID_KEY_FORMAT]: FeatureErrorSeverity.MEDIUM,
} as const;
