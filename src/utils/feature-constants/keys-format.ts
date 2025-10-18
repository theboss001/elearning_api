export const FEATURE_KEY_FORMAT = /^[a-z](?:[a-z0-9]|-(?!-)){1,255}$/;

/**
 * Validates the format of a feature key.
 * @param key - The feature key to validate.
 * @returns True if the feature key format is valid, false otherwise.
 */
export function isValidFeatureKey(key: string): boolean {
	return FEATURE_KEY_FORMAT.test(key);
}

/**
 * @param key - The feature key to validate.
 * @throws Will throw an error if the feature key format is invalid.
 */
export function validateFeatureKey(key: string): void {
	if (!key) {
		throw new Error('Feature key is required');
	} else if (!isValidFeatureKey(key)) {
		throw new Error('Invalid feature key format');
	}
}
