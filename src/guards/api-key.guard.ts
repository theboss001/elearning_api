import { Injectable, ExecutionContext, UnauthorizedException, CanActivate } from '@nestjs/common';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from 'src/decorators/public.decorator';
import { EnvironmentConfigService } from 'src/config/environment-config/environment-config.service';

/**
 * Service types that can use API keys
 */
export enum ServiceType {
	SCHEDULER = 'SCHEDULER',
	AI_AGENT = 'AI_AGENT',
	WEBHOOK = 'WEBHOOK',
	INTEGRATION = 'INTEGRATION',
	INTERNAL_SERVICE = 'INTERNAL_SERVICE',
}

/**
 * API Key Guard
 *
 * Authenticates external services, schedulers, and agents using API keys.
 * API keys are passed via the `x-api-key` header.
 *
 * Flow:
 * 1. Extract API key from `x-api-key` header
 * 2. Validate key against ApiKeyRepository
 * 3. Check if key is active and not expired
 * 4. Verify service has required permissions
 * 5. Attach service info to request.service
 *
 * @example
 * ```typescript
 * @UseGuards(ApiKeyGuard)
 * @Post('webhooks/process')
 * async processWebhook(@Body() payload: any, @Req() req: Request) {
 *   const service = req['service'];
 *   // Process webhook from external service
 * }
 * ```
 *
 * @example With specific service type check
 * ```typescript
 * @UseGuards(ApiKeyGuard)
 * @RequireServiceType(ServiceType.SCHEDULER)
 * @Post('scheduled-tasks/run')
 * async runScheduledTask() {
 *   // Only scheduler service can trigger this
 * }
 * ```
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
	// TODO: Inject ApiKeyRepository once created
	// constructor(
	//   private readonly apiKeyRepository: ApiKeyRepository,
	//   private readonly reflector: Reflector,
	//   private readonly environmentConfigService: EnvironmentConfigService,
	// ) {}

	constructor(
		private readonly reflector: Reflector,
		private readonly environmentConfigService: EnvironmentConfigService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		// Check if route is public
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (isPublic) {
			return true;
		}

		const request = context.switchToHttp().getRequest<Request>();
		const apiKey = this.extractApiKey(request);

		if (!apiKey) {
			throw new UnauthorizedException('Missing API key. Provide x-api-key header.');
		}

		try {
			// TODO: Validate API key against database
			// const apiKeyEntity = await this.apiKeyRepository.findByKey(apiKey);
			//
			// if (!apiKeyEntity) {
			//   throw new UnauthorizedException('Invalid API key');
			// }
			//
			// if (!apiKeyEntity.isActive) {
			//   throw new UnauthorizedException('API key is inactive');
			// }
			//
			// if (apiKeyEntity.expiresAt && apiKeyEntity.expiresAt < new Date()) {
			//   throw new UnauthorizedException('API key has expired');
			// }
			//
			// // Check if service has required permissions for this endpoint
			// const requiredPermissions = this.reflector.get<string[]>(
			//   'permissions',
			//   context.getHandler(),
			// );
			//
			// if (requiredPermissions && requiredPermissions.length > 0) {
			//   const hasPermission = requiredPermissions.every(permission =>
			//     apiKeyEntity.permissions.includes(permission),
			//   );
			//
			//   if (!hasPermission) {
			//     throw new UnauthorizedException('Insufficient permissions');
			//   }
			// }
			//
			// // Attach service info to request
			// request['service'] = {
			//   id: apiKeyEntity.id,
			//   name: apiKeyEntity.name,
			//   type: apiKeyEntity.serviceType,
			//   permissions: apiKeyEntity.permissions,
			// };

			// TEMPORARY: For development, accept any API key matching env variable
			const validApiKey = this.environmentConfigService.getInternalApiKey();

			if (!validApiKey) {
				throw new UnauthorizedException(
					'API key authentication not configured. Set INTERNAL_API_KEY in environment.',
				);
			}

			if (apiKey !== validApiKey) {
				throw new UnauthorizedException('Invalid API key');
			}

			// Attach basic service info for development
			request['service'] = {
				type: ServiceType.INTERNAL_SERVICE,
				name: 'Development Service',
			};

			return true;
		} catch (error) {
			if (error instanceof UnauthorizedException) {
				throw error;
			}
			throw new UnauthorizedException('API key validation failed');
		}
	}

	/**
	 * Extract API key from request headers
	 * Supports multiple header formats:
	 * - x-api-key: <key>
	 * - authorization: ApiKey <key>
	 */
	private extractApiKey(request: Request): string | undefined {
		// Check x-api-key header (preferred)
		const apiKeyHeader = request.headers['x-api-key'] as string;
		if (apiKeyHeader) {
			return apiKeyHeader;
		}

		// Check authorization header with ApiKey scheme
		const authorization = request.headers.authorization;
		if (authorization) {
			const [scheme, key] = authorization.split(' ');
			if (scheme === 'ApiKey' && key) {
				return key;
			}
		}

		return undefined;
	}
}
