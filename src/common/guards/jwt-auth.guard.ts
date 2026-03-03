import { RoleName } from '@entities/role.entity';
import { UserEntity } from '@entities/user.entity';
import { AuthContext } from '@interfaces/auth';
import {
	Injectable,
	CanActivate,
	Inject,
	ExecutionContext,
	BadRequestException,
	UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRepository } from '@repositories/user-repository';
import { AppProvidersTokens } from '@utils/app-constants';
import { AppRole } from './roles.guard';
import { Request } from 'express';
import { AppJwtService } from '@common/config';
import { IS_PUBLIC_KEY } from '@common/decorators';

type EntityType = 'User' | 'Instructor' | 'Administrator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		private readonly userRepository: UserRepository,
		private readonly reflector: Reflector,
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
			throw new BadRequestException(
				'Ambiguous authentication: provide either Bearer token or x-api-key header, not both',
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
		throw new UnauthorizedException(
			'Authentication required. Provide Bearer token or x-api-key header.',
		);
	}

	/**
	 * Validate JWT Bearer token
	 */
	private async validateJwtToken(request: Request, token: string): Promise<boolean> {
		try {
			const payload = await this.jwtService.validateAccessToken(token);

			if (!payload?.sub?.id) {
				throw new UnauthorizedException('Invalid token payload');
			}

			const entityType = (payload.entityType as EntityType) || 'User';
			const user = await this.loadUser(payload.sub.id);

			if (!user) {
				throw new UnauthorizedException(`${entityType} not found`);
			}

			await this.validateUserStatus(user, entityType);

			request['user'] = user;
			request['authContext'] = this.buildAuthContext(user);

			return true;
		} catch (error) {
			if (error instanceof UnauthorizedException) {
				throw error;
			}
			throw new UnauthorizedException('Invalid or expired token');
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

	private async validateUserStatus(user: UserEntity, entityType: EntityType): Promise<void> {
		// Instructor tokens must map to a user with an instructor profile
		if (entityType === 'Instructor' && !user.instructorProfile) {
			throw new UnauthorizedException('Instructor profile not found for this account');
		}

		// Administrator tokens must map to a user with the admin base role
		if (entityType === 'Administrator' && !user.hasRole(RoleName.ADMIN)) {
			throw new UnauthorizedException('Administrator role not assigned to this account');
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
