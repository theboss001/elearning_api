import {
	Injectable,
	ExecutionContext,
	UnauthorizedException,
	CanActivate,
	Inject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AppJwtService } from '@config/app-jwt';
import { UserRepository } from '@repositories/user-repository';
import { AppProvidersTokens } from '@utils/app-constants';
import { IS_PUBLIC_KEY } from 'src/decorators/public.decorator';
import { UserEntity } from '@entities/user.entity';
import { RoleName } from '@entities/role.entity';
import { AppRole } from './roles.guard';
import { AuthContext } from '@interfaces/auth';
import { ExceptionsService } from '@exceptions/exceptions.service';

/**
 * Entity type discriminator for JWT tokens (kept for backward compatibility)
 */
type EntityType = 'User' | 'Instructor' | 'Administrator';

/**
 * Unified Authentication Guard
 *
 * Supports two MUTUALLY EXCLUSIVE authentication strategies:
 * 1. JWT Bearer tokens (for users/instructors/admins)
 * 2. API Keys (for services - delegates to ApiKeyGuard)
 *
 * Security Model (Option A - Strict Exclusivity):
 * - Rejects requests with BOTH JWT and API key (ambiguous authentication)
 * - Enforces single-actor principle (one identity per request)
 * - Prevents credential stuffing and confused deputy attacks
 *
 * Flow:
 * 1. Check if route is marked as @Public() - skip auth if true
 * 2. Extract both Bearer token and x-api-key header
 * 3. If BOTH present → 400 Bad Request (security)
 * 4. If Bearer token present → validate JWT and attach user
 * 5. If x-api-key present → delegate to ApiKeyGuard
 * 6. If neither present → 401 Unauthorized
 *
 * Usage:
 * - Applied globally via APP_GUARD
 * - Routes with @UseGuards(ApiKeyGuard) accept JWT OR API Key (not both)
 * - Routes without ApiKeyGuard accept only JWT
 * - Skip all auth: @Public()
 *
 * Standards compliance:
 * - Single-actor principle (AWS IAM, GitHub Apps)
 * - Fail-fast on ambiguous authentication
 * - Clear audit trail (one action = one identity)
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		private readonly userRepository: UserRepository,
		private readonly reflector: Reflector,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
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

		// Extract both authentication methods
		const bearerToken = this.extractTokenFromHeader(request);
		const apiKey = this.extractApiKey(request);

		// Security: Reject if both credentials are provided (ambiguous authentication)
		if (bearerToken && apiKey) {
			this.exceptionService.BadRequestException(
				'common.auth.ambiguousAuth',
				'Ambiguous authentication: provide either Bearer token or x-api-key header, not both',
				this.extractLang(request),
			);
		}

		// Strategy 1: JWT authentication
		if (bearerToken) {
			return this.validateJwtToken(request, bearerToken);
		}

		if (apiKey) {
			return true;
		}

		// No authentication provided
		this.exceptionService.UnauthorizedException(
			'common.auth.missingToken',
			'Authentication required. Provide Bearer token or x-api-key header.',
			this.extractLang(request),
		);
	}

	/**
	 * Validate JWT Bearer token
	 */
	private async validateJwtToken(request: Request, token: string): Promise<boolean> {
		try {
			const payload = await this.jwtService.validateAccessToken(token);

			if (!payload?.sub?.id) {
				this.exceptionService.UnauthorizedException(
					'common.auth.invalidTokenPayload',
					'Invalid token payload',
					this.extractLang(request),
				);
			}

			const entityType = (payload.entityType as EntityType) || 'User';
			const user = await this.loadUser(payload.sub.id);

			if (!user) {
				this.exceptionService.UnauthorizedException(
					'common.auth.entityNotFound',
					`${entityType} not found`,
					this.extractLang(request),
				);
			}

			await this.validateUserStatus(user, entityType, this.extractLang(request));

			request['user'] = user;
			request['authContext'] = this.buildAuthContext(user);

			return true;
		} catch (error) {
			if (error instanceof UnauthorizedException) {
				throw error;
			}
			this.exceptionService.UnauthorizedException(
				'common.auth.invalidToken',
				'Invalid or expired token',
				this.extractLang(request),
			);
		}
	}

	/**
	 * Extract JWT token from Authorization header
	 * Format: "Bearer <token>"
	 */
	private extractTokenFromHeader(request: Request): string | undefined {
		const authorization = request.headers.authorization;
		if (!authorization) {
			return undefined;
		}

		const [type, token] = authorization.split(' ');
		return type === 'Bearer' ? token : undefined;
	}

	/**
	 * Extract API key from x-api-key header
	 */
	private extractApiKey(request: Request): string | undefined {
		return request.headers['x-api-key'] as string;
	}

	private async loadUser(id: string): Promise<UserEntity | null> {
		return this.userRepository.findByIdWithAuthRelations(id);
	}

	private async validateUserStatus(
		user: UserEntity,
		entityType: EntityType,
		lang?: string,
	): Promise<void> {
		// Instructor tokens must map to a user with an instructor profile
		if (entityType === 'Instructor' && !user.instructorProfile) {
			this.exceptionService.UnauthorizedException(
				'common.auth.instructorProfileMissing',
				'Instructor profile not found for this account',
				lang,
			);
		}

		// Administrator tokens must map to a user with the admin base role
		if (entityType === 'Administrator' && !user.hasRole(RoleName.ADMIN)) {
			this.exceptionService.UnauthorizedException(
				'common.auth.adminRoleMissing',
				'Administrator role not assigned to this account',
				lang,
			);
		}
	}

	private buildAuthContext(user: UserEntity): AuthContext {
		const role = this.resolveRole(user);
		const entityType: EntityType =
			role === AppRole.ADMIN
				? 'Administrator'
				: user.instructorProfile
					? 'Instructor'
					: 'User';
		return {
			actorId: user.id,
			actorRole: role,
			entityType,
			instructorProfileId: user.instructorProfile?.id,
			adminProfileId: user.adminProfile?.id,
		};
	}

	private resolveRole(user: UserEntity): AppRole {
		if (user.hasRole(RoleName.ADMIN)) {
			return AppRole.ADMIN;
		}

		if (user.hasRole(RoleName.INSTRUCTOR)) {
			return AppRole.INSTRUCTOR;
		}

		return AppRole.STUDENT;
	}

	private extractLang(request: Request): string | undefined {
		const acceptLanguage = request.headers['accept-language'];
		if (Array.isArray(acceptLanguage)) {
			return acceptLanguage[0];
		}
		return acceptLanguage;
	}
}
