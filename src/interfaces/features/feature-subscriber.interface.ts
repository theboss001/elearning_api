import { Scope, State, FeatureType } from '@app-types/feature-toggle';

/**
 * Context information for feature access validation
 */
export interface IFeatureAccessContext {
	/**
	 * User ID accessing the feature
	 */
	userId?: string;

	/**
	 * Country code of the user (ISO 3166-1 alpha-2)
	 */
	countryCode?: string;

	/**
	 * Region where the user is located
	 */
	region?: string;

	/**
	 * IP address for geolocation-based features
	 */
	ipAddress?: string;

	/**
	 * User role or permission level
	 */
	userRole?: string;

	/**
	 * Additional metadata for feature access
	 */
	metadata?: Record<string, string | number | boolean>;

	/**
	 * Request timestamp
	 */
	timestamp?: Date;
}

/**
 * Result of feature access validation
 */
export interface IFeatureAccessResult {
	/**
	 * Whether access is allowed
	 */
	allowed: boolean;

	/**
	 * Feature configuration if access is allowed
	 */
	feature?: {
		key: string;
		scope: Scope;
		state: State;
		type: FeatureType;
		enabled: boolean;
		description?: string;
	};

	/**
	 * Reason for denial if access is not allowed
	 */
	reason?: string;

	/**
	 * Error code for programmatic handling
	 */
	errorCode?: string;

	/**
	 * Additional validation metadata
	 */
	metadata?: Record<string, string | number | boolean>;
}

/**
 * Feature access record for analytics and auditing
 */
export interface IFeatureAccessRecord {
	/**
	 * Feature key accessed
	 */
	featureKey: string;

	/**
	 * Access context information
	 */
	context: IFeatureAccessContext;

	/**
	 * Access result
	 */
	result: IFeatureAccessResult;

	/**
	 * Access timestamp
	 */
	accessedAt: Date;

	/**
	 * Execution time in milliseconds
	 */
	executionTime?: number;

	/**
	 * Method or endpoint that accessed the feature
	 */
	source?: string;
}

/**
 * Feature usage analytics data
 */
export interface IFeatureAnalytics {
	/**
	 * Feature key
	 */
	featureKey: string;

	/**
	 * Total access attempts
	 */
	totalAccess: number;

	/**
	 * Successful access attempts
	 */
	successfulAccess: number;

	/**
	 * Denied access attempts
	 */
	deniedAccess: number;

	/**
	 * Unique users who accessed the feature
	 */
	uniqueUsers: number;

	/**
	 * Access by scope breakdown
	 */
	accessByScope: Record<Scope, number>;

	/**
	 * Access by country breakdown
	 */
	accessByCountry: Record<string, number>;

	/**
	 * Average execution time
	 */
	averageExecutionTime: number;

	/**
	 * Analytics time range
	 */
	timeRange: {
		from: Date;
		to: Date;
	};
}

/**
 * Feature subscriber interface for recording and validating feature access
 */
export interface IFeatureSubscriber {
	/**
	 * Validate feature access based on context
	 * @param featureKey - The feature to validate
	 * @param context - Access context information
	 * @returns Promise<IFeatureAccessResult> - Validation result
	 */
	validateFeatureAccess(
		featureKey: string,
		context: IFeatureAccessContext,
	): Promise<IFeatureAccessResult>;

	/**
	 * Record feature access attempt
	 * @param record - Feature access record
	 * @returns Promise<void>
	 */
	recordFeatureAccess(record: IFeatureAccessRecord): Promise<void>;

	/**
	 * Check if feature is enabled for specific scope
	 * @param featureKey - The feature to check
	 * @param scope - The scope to check against
	 * @param context - Access context information
	 * @returns Promise<boolean> - Whether feature is enabled
	 */
	isFeatureEnabled(
		featureKey: string,
		scope: Scope,
		context: IFeatureAccessContext,
	): Promise<boolean>;

	/**
	 * Get feature configuration if accessible
	 * @param featureKey - The feature to get
	 * @param context - Access context information
	 * @returns Promise<IFeatureAccessResult> - Feature configuration or denial reason
	 */
	getFeatureConfig(
		featureKey: string,
		context: IFeatureAccessContext,
	): Promise<IFeatureAccessResult>;

	/**
	 * Validate feature state (e.g., not deprecated or removed)
	 * @param featureKey - The feature to validate
	 * @param allowedStates - States that are considered valid
	 * @returns Promise<boolean> - Whether feature state is valid
	 */
	validateFeatureState(featureKey: string, allowedStates?: State[]): Promise<boolean>;

	/**
	 * Get feature usage analytics
	 * @param featureKey - The feature to get analytics for
	 * @param timeRange - Time range for analytics
	 * @returns Promise<IFeatureAnalytics> - Usage analytics data
	 */
	getFeatureAnalytics(
		featureKey: string,
		timeRange?: { from: Date; to: Date },
	): Promise<IFeatureAnalytics>;
}

/**
 * Feature access configuration for decorators
 */
export interface IFeatureAccessConfig {
	/**
	 * Feature key to check
	 */
	feature: string;

	/**
	 * Required scope for access
	 */
	scope?: Scope;

	/**
	 * Required states for the feature to be accessible
	 */
	allowedStates?: State[];

	/**
	 * Required feature types
	 */
	allowedTypes?: FeatureType[];

	/**
	 * Whether to throw exception on access denied
	 */
	throwOnDenied?: boolean;

	/**
	 * Custom error message for access denied
	 */
	errorMessage?: string;

	/**
	 * Whether to record access attempt
	 */
	recordAccess?: boolean;

	/**
	 * Additional metadata for the access check
	 */
	metadata?: Record<string, string | number | boolean>;
}
