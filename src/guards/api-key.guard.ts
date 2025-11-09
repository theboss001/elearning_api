import {
	Injectable,
	ExecutionContext,
	UnauthorizedException,
	CanActivate,
	ForbiddenException,
	Inject,
} from '@nestjs/common';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { EnvironmentConfigService } from '@config/environment-config';
import { ApiKeyRepository } from '@repositories/api-key-repository';
import { ServiceType } from '@entities/api-key.entity';
import { SERVICE_TYPE_KEY } from 'src/decorators/service-type.decorator';
import { AppProvidersTokens } from '@utils/app-constants';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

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
	constructor(
		private readonly apiKeyRepository: ApiKeyRepository,
		private readonly reflector: Reflector,
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly environmentConfigService: EnvironmentConfigService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest<Request>();
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (isPublic) {
			return true;
		}

		const apiKey = this.extractApiKey(request);

		if (!apiKey) {
			throw new UnauthorizedException('Missing API key. Provide x-api-key header.');
		}

		try {
			const validApiKey = this.environmentConfigService.getInternalApiKey();

			if (validApiKey && apiKey === validApiKey) {
				this.attachServiceToRequest(request, {
					type: ServiceType.INTERNAL_SERVICE,
					name: 'Internal Service',
				});
				return true;
			}

			// Validate API key against database
			const apiKeyEntity = await this.apiKeyRepository.validateKey(apiKey);

			if (!apiKeyEntity) {
				throw new UnauthorizedException('Invalid API key');
			}

			const requiredServiceTypes = this.getRequiredServiceTypes(context);
			if (
				requiredServiceTypes &&
				requiredServiceTypes.length > 0 &&
				!requiredServiceTypes.includes(apiKeyEntity.serviceType)
			) {
				throw new ForbiddenException('Service type not allowed for this endpoint');
			}

			this.attachServiceToRequest(request, {
				id: apiKeyEntity.id,
				name: apiKeyEntity.name,
				type: apiKeyEntity.serviceType,
				permissions: apiKeyEntity.permissions,
			});

			await this.apiKeyRepository.updateLastUsed(
				apiKeyEntity.id,
				this.extractClientIp(request),
			);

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

	private getRequiredServiceTypes(context: ExecutionContext): ServiceType[] | undefined {
		return this.reflector.getAllAndOverride<ServiceType[]>(SERVICE_TYPE_KEY, [
			context.getHandler(),
			context.getClass(),
		]);
	}

	private attachServiceToRequest(
		request: Request,
		service: { id?: string; name: string; type: ServiceType; permissions?: string[] },
	): void {
		request['service'] = service;
	}

	private extractClientIp(request: Request): string | undefined {
		const forwardedFor = request.headers['x-forwarded-for'];
		if (typeof forwardedFor === 'string') {
			return forwardedFor.split(',')[0]?.trim();
		}
		if (Array.isArray(forwardedFor)) {
			return forwardedFor[0];
		}
		return request.ip;
	}
}
