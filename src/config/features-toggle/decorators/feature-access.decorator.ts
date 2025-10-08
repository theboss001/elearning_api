import { SetMetadata } from '@nestjs/common';
import { IFeatureAccessConfig } from '@interfaces/features-toggle';

/**
 * Metadata key for feature access configuration
 */
export const FEATURE_ACCESS_KEY = 'feature_access';

/**
 * Decorator to mark methods or classes that require feature access validation
 *
 * Usage examples:
 *
 * @FeatureAccess({ feature: 'advanced_analytics', scope: 'global' })
 * @Get('/analytics')
 * async getAdvancedAnalytics() { ... }
 *
 * @FeatureAccess({
 *   feature: 'payment_processing',
 *   allowedStates: ['stable', 'beta'],
 *   throwOnDenied: true,
 *   errorMessage: 'Payment processing is not available in your region'
 * })
 * @Post('/payment')
 * async processPayment() { ... }
 *
 * @param config - Feature access configuration
 */
export const FeatureAccess = (config: IFeatureAccessConfig | string) => {
	// If config is a string, treat it as the feature key with default settings
	const featureConfig: IFeatureAccessConfig =
		typeof config === 'string'
			? {
					feature: config,
					throwOnDenied: true,
					recordAccess: true,
				}
			: {
					throwOnDenied: true,
					recordAccess: true,
					...config,
				};

	return SetMetadata(FEATURE_ACCESS_KEY, featureConfig);
};

/**
 * Simplified decorator for basic feature checks
 *
 * Usage:
 * @RequireFeature('user_dashboard')
 * @Get('/dashboard')
 * async getUserDashboard() { ... }
 *
 * @param featureKey - The feature key to check
 */
export const RequireFeature = (featureKey: string) =>
	FeatureAccess({
		feature: featureKey,
		throwOnDenied: true,
		recordAccess: true,
	});

/**
 * Decorator for beta features that should only be accessible in beta or stable states
 *
 * Usage:
 * @BetaFeature('new_course_builder')
 * @Post('/courses/beta')
 * async createCourseWithNewBuilder() { ... }
 *
 * @param featureKey - The feature key to check
 */
export const BetaFeature = (featureKey: string) =>
	FeatureAccess({
		feature: featureKey,
		allowedStates: ['beta', 'stable'],
		throwOnDenied: true,
		recordAccess: true,
		errorMessage: `Feature '${featureKey}' is currently in beta and not available`,
	});

/**
 * Decorator for stable features only
 *
 * Usage:
 * @StableFeature('core_payment')
 * @Post('/payment/process')
 * async processPayment() { ... }
 *
 * @param featureKey - The feature key to check
 */
export const StableFeature = (featureKey: string) =>
	FeatureAccess({
		feature: featureKey,
		allowedStates: ['stable'],
		throwOnDenied: true,
		recordAccess: true,
		errorMessage: `Feature '${featureKey}' is not yet stable and unavailable`,
	});

/**
 * Decorator for permission-based features
 *
 * Usage:
 * @PermissionFeature('admin_panel')
 * @Get('/admin')
 * async getAdminPanel() { ... }
 *
 * @param featureKey - The feature key to check
 */
export const PermissionFeature = (featureKey: string) =>
	FeatureAccess({
		feature: featureKey,
		allowedTypes: ['permission'],
		allowedStates: ['stable', 'beta'],
		throwOnDenied: true,
		recordAccess: true,
		errorMessage: `You don't have permission to access '${featureKey}'`,
	});

/**
 * Decorator for operational features (circuit breakers, maintenance modes, etc.)
 *
 * Usage:
 * @OperationalFeature('maintenance_mode')
 * @Get('/status')
 * async getSystemStatus() { ... }
 *
 * @param featureKey - The feature key to check
 */
export const OperationalFeature = (featureKey: string) =>
	FeatureAccess({
		feature: featureKey,
		allowedTypes: ['operational'],
		allowedStates: ['stable', 'beta', 'experimental'],
		throwOnDenied: false, // Usually don't throw for operational features
		recordAccess: true,
	});
