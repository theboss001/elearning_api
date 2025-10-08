import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { FEATURE_ACCESS_KEY } from '../decorators/feature-access.decorator';
import { IFeatureAccessConfig, IFeatureAccessContext, IFeatureAccessResult, IFeatureSubscriber } from '@interfaces/features-toggle';
import { FeatureExceptionsService } from '../exceptions/feature-exceptions.service';
import { FeatureErrorCodes, FeatureTranslationKeys } from '@utils/feature-constants';

/**
 * User interface for request context
 */
interface RequestUser {
	id?: string;
	userId?: string;
	sub?: string;
	role?: string;
	roles?: string[];
	country?: string;
	region?: string;
}

/**
 * Extended Request interface with user
 */
interface RequestWithUser extends Request {
	user?: RequestUser;
}

/**
 * Guard that enforces feature access rules based on decorators
 * This guard checks feature toggles before allowing access to protected routes
 */
@Injectable()
export class FeatureAccessGuard implements CanActivate {
	private readonly logger = new Logger(FeatureAccessGuard.name);

	constructor(
		private readonly reflector: Reflector,
		private readonly featureSubscriber: IFeatureSubscriber,
		private readonly featureExceptions: FeatureExceptionsService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		// Get feature access configuration from decorator metadata
		const featureConfig = this.reflector.getAllAndOverride<IFeatureAccessConfig>(FEATURE_ACCESS_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		// If no feature access configuration, allow access
		if (!featureConfig) {
			return true;
		}

		const request = context.switchToHttp().getRequest<RequestWithUser>();
		const startTime = Date.now();

		try {
			// Build access context from request
			const accessContext = this.buildAccessContext(request);

			// Validate feature access
			const accessResult = await this.featureSubscriber.validateFeatureAccess(featureConfig.feature, accessContext);

			// Record the access attempt if configured
			if (featureConfig.recordAccess) {
				await this.recordAccess(featureConfig, accessContext, accessResult, startTime, context);
			}

			// Handle access result
			if (!accessResult.allowed) {
				if (featureConfig.throwOnDenied) {
					await this.handleFeatureAccessDenied(featureConfig, accessResult, accessContext);
				} else {
					this.logger.debug(`Feature access denied (non-throwing): ${accessResult.reason}`, {
						feature: featureConfig.feature,
						userId: accessContext.userId,
					});
					return false;
				}
			}

			this.logger.debug(`Feature access granted: ${featureConfig.feature}`, {
				feature: featureConfig.feature,
				userId: accessContext.userId,
				scope: accessResult.feature?.scope,
				state: accessResult.feature?.state,
			});

			return true;
		} catch (error) {
			// Log unexpected errors
			this.logger.error(`Error validating feature access: ${error.message}`, {
				feature: featureConfig.feature,
				error: error.stack,
			});

			// If throwOnDenied is false, allow access on errors (fail open)
			// If throwOnDenied is true, deny access on errors (fail closed)
			if (featureConfig.throwOnDenied) {
				await this.featureExceptions.FeatureValidationException(
					featureConfig.feature,
					featureConfig.errorMessage || 'features.validationError',
					undefined,
					this.extractLanguage(context),
				);
			}

			return false;
		}
	}

	/**
	 * Handle feature access denied with appropriate exception type
	 */
	private async handleFeatureAccessDenied(
		featureConfig: IFeatureAccessConfig,
		accessResult: IFeatureAccessResult,
		accessContext: IFeatureAccessContext,
	): Promise<void> {
		const lang = accessContext.metadata?.language as string;
		const errorCode = accessResult.errorCode;

		this.logger.warn(`Feature access denied: ${accessResult.reason}`, {
			feature: featureConfig.feature,
			userId: accessContext.userId,
			reason: accessResult.reason,
			errorCode: accessResult.errorCode,
		});

		// Determine the appropriate exception type based on error code or reason
		switch (errorCode) {
			case FeatureErrorCodes.FEATURE_DISABLED: {
				await this.featureExceptions.FeatureDisabledException(
					featureConfig.feature,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_DISABLED],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_SCOPE_DENIED: {
				const scope = (accessResult.metadata?.scope as string) || 'region';
				await this.featureExceptions.FeatureScopeException(
					featureConfig.feature,
					scope,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_SCOPE_DENIED],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_INVALID_STATE: {
				const state = (accessResult.metadata?.state as string) || 'unknown';
				await this.featureExceptions.FeatureStateException(
					featureConfig.feature,
					state,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_INVALID_STATE],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_PERMISSION_DENIED: {
				const permission = (accessResult.metadata?.permission as string) || 'access';
				await this.featureExceptions.FeaturePermissionException(
					featureConfig.feature,
					permission,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_PERMISSION_DENIED],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR: {
				await this.featureExceptions.FeatureConfigurationException(
					featureConfig.feature,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_CONFIGURATION_ERROR],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_VALIDATION_ERROR: {
				await this.featureExceptions.FeatureValidationException(
					featureConfig.feature,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_VALIDATION_ERROR],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_NOT_FOUND: {
				await this.featureExceptions.FeatureConfigurationException(
					featureConfig.feature,
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_NOT_FOUND],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_COUNTRY_RESTRICTED:
			case FeatureErrorCodes.FEATURE_REGION_RESTRICTED: {
				const scope = errorCode === FeatureErrorCodes.FEATURE_COUNTRY_RESTRICTED ? 'country' : 'region';
				await this.featureExceptions.FeatureScopeException(
					featureConfig.feature,
					scope,
					featureConfig.errorMessage || FeatureTranslationKeys[errorCode],
					undefined,
					lang,
				);
				break;
			}

			case FeatureErrorCodes.FEATURE_USER_LEVEL_RESTRICTED: {
				await this.featureExceptions.FeaturePermissionException(
					featureConfig.feature,
					'user_level',
					featureConfig.errorMessage || FeatureTranslationKeys[FeatureErrorCodes.FEATURE_USER_LEVEL_RESTRICTED],
					undefined,
					lang,
				);
				break;
			}

			default: {
				// Default to general feature disabled exception
				await this.featureExceptions.FeatureDisabledException(
					featureConfig.feature,
					featureConfig.errorMessage || accessResult.reason || 'features.notAvailable',
					undefined,
					lang,
				);
			}
		}
	}

	/**
	 * Extract language from execution context
	 */
	private extractLanguage(context: ExecutionContext): string {
		const request = context.switchToHttp().getRequest();
		return request.i18nLang || request.headers['accept-language']?.split(',')[0] || 'en';
	}

	/**
	 * Build access context from HTTP request
	 */
	private buildAccessContext(request: RequestWithUser): IFeatureAccessContext {
		// Extract user information from request
		const user = request.user;
		const userId = user?.id || user?.userId || user?.sub;
		const userRole = user?.role || user?.roles?.[0];

		// Extract location information
		const countryCode = this.extractCountryCode(request);
		const region = this.extractRegion(request);
		const ipAddress = this.extractIpAddress(request);

		return {
			userId,
			countryCode,
			region,
			ipAddress,
			userRole,
			timestamp: new Date(),
			metadata: {
				userAgent: request.headers['user-agent'] || '',
				path: request.path,
				method: request.method,
				language: request.i18nLang || 'en',
			},
		};
	}

	/**
	 * Extract country code from request headers or user data
	 */
	private extractCountryCode(request: RequestWithUser): string | undefined {
		// Try to get from custom headers first
		const countryFromHeader = request.headers['x-country-code'] as string;
		if (countryFromHeader) {
			return countryFromHeader.toUpperCase();
		}

		// Try to get from CloudFlare headers
		const cfCountry = request.headers['cf-ipcountry'] as string;
		if (cfCountry && cfCountry !== 'XX') {
			return cfCountry.toUpperCase();
		}

		// Try to get from user profile
		const user = request.user;
		if (user?.country) {
			return user.country.toUpperCase();
		}

		return undefined;
	}

	/**
	 * Extract region from request or user data
	 */
	private extractRegion(request: RequestWithUser): string | undefined {
		// Try to get from custom headers
		const regionFromHeader = request.headers['x-region'] as string;
		if (regionFromHeader) {
			return regionFromHeader;
		}

		// Try to get from user profile
		const user = request.user;
		if (user?.region) {
			return user.region;
		}

		return undefined;
	}

	/**
	 * Extract IP address from request
	 */
	private extractIpAddress(request: RequestWithUser): string | undefined {
		// Try various headers for IP address
		const forwarded = request.headers['x-forwarded-for'] as string;
		if (forwarded) {
			return forwarded.split(',')[0].trim();
		}

		const realIp = request.headers['x-real-ip'] as string;
		if (realIp) {
			return realIp;
		}

		const cfConnectingIp = request.headers['cf-connecting-ip'] as string;
		if (cfConnectingIp) {
			return cfConnectingIp;
		}

		return request.connection.remoteAddress || request.socket.remoteAddress;
	}

	/**
	 * Record feature access attempt
	 */
	private async recordAccess(
		featureConfig: IFeatureAccessConfig,
		accessContext: IFeatureAccessContext,
		accessResult: IFeatureAccessResult,
		startTime: number,
		executionContext: ExecutionContext,
	): Promise<void> {
		try {
			const endTime = Date.now();
			const executionTime = endTime - startTime;

			// Get source information
			const handler = executionContext.getHandler();
			const className = executionContext.getClass().name;
			const methodName = handler.name;
			const source = `${className}.${methodName}`;

			await this.featureSubscriber.recordFeatureAccess({
				featureKey: featureConfig.feature,
				context: accessContext,
				result: accessResult,
				accessedAt: new Date(),
				executionTime,
				source,
			});
		} catch (error) {
			this.logger.error(`Failed to record feature access: ${error.message}`, {
				feature: featureConfig.feature,
				error: error.stack,
			});
			// Don't throw here as recording failure shouldn't block access
		}
	}
}
