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
 * JWT Authentication Guard
 *
 * Validates JWT access tokens and attaches authenticated user/instructor/admin to request.
 *
 * Flow:
 * 1. Check if route is marked as @Public() - skip auth if true
 * 2. Extract Bearer token from Authorization header
 * 3. Validate token using AppJwtService
 * 4. Load entity from database based on entityType (User, Instructor, Administrator)
 * 5. Attach entity to request.user
 *
 * Usage:
 * - Apply globally in main.ts: app.useGlobalGuards(new JwtAuthGuard())
 * - Or per route: @UseGuards(JwtAuthGuard)
 * - Skip auth: @Public()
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
		const token = this.extractTokenFromHeader(request);

		if (!token) {
			this.exceptionService.UnauthorizedException(
				'common.auth.missingToken',
				'Missing authentication token',
				this.extractLang(request),
			);
		}

		try {
			// Validate token and get payload
			const payload = await this.jwtService.validateAccessToken(token);

			if (!payload?.sub?.id) {
				this.exceptionService.UnauthorizedException(
					'common.auth.invalidTokenPayload',
					'Invalid token payload',
					this.extractLang(request),
				);
			}

			// Get entity type from token (defaults to 'User' for backward compatibility)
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
				this.exceptionService.UnauthorizedException(
					'common.auth.invalidToken',
					error.message,
					this.extractLang(request),
				);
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
