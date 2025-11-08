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
import { InstructorsRepository } from '@repositories/instructors-repository';
import { AdministratorRepository } from '@repositories/administrator-repository';
import { AppProvidersTokens } from '@utils/app-constants';
import { IS_PUBLIC_KEY } from 'src/decorators/public.decorator';
import { UserEntity } from '@entities/user.entity';
import { InstructorEntity } from '@entities/instructor.entity';
import { AdministratorEntity, AdminRole } from '@entities/administrator.entity';
import { UserRole } from './roles.guard';
import { AuthContext } from '@interfaces/auth';
import { ExceptionsService } from '@exceptions/exceptions.service';

/**
 * Entity type discriminator for JWT tokens
 */
type EntityType = 'User' | 'Instructor' | 'Administrator';

/**
 * Union type for all authenticated entities
 */
type AuthenticatedEntity = UserEntity | InstructorEntity | AdministratorEntity;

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
		private readonly instructorsRepository: InstructorsRepository,
		private readonly administratorRepository: AdministratorRepository,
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

			// Load entity from appropriate repository based on type
			const entity = await this.loadEntity(payload.sub.id, entityType);

			if (!entity) {
				this.exceptionService.UnauthorizedException(
					'common.auth.entityNotFound',
					`${entityType} not found`,
					this.extractLang(request),
				);
			}

			// Additional status checks based on entity type
			await this.validateEntityStatus(entity, entityType, this.extractLang(request));

			// Attach entity and authorization context to request for use in controllers
			request['user'] = entity;
			request['authContext'] = this.buildAuthContext(entity, entityType);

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

	/**
	 * Load entity from appropriate repository based on type
	 */
	private async loadEntity(
		id: string,
		entityType: EntityType,
	): Promise<AuthenticatedEntity | null> {
		switch (entityType) {
			case 'User':
				return this.userRepository.findById(id);
			case 'Instructor':
				return this.instructorsRepository.findById(id);
			case 'Administrator':
				return this.administratorRepository.findById(id);
			default:
				throw new UnauthorizedException(`Invalid entity type: ${entityType}`);
		}
	}

	/**
	 * Validate entity status based on type
	 */
	private async validateEntityStatus(
		entity: AuthenticatedEntity,
		entityType: EntityType,
		lang?: string,
	): Promise<void> {
		if (entityType === 'User') {
			// Add user-specific status checks if needed
			// Example: if (!user.isActive) throw new UnauthorizedException('Account inactive');
		}

		if (entityType === 'Instructor') {
			// Add instructor-specific status checks if needed
			// Example: if (instructor.status !== 'ACTIVE') throw new UnauthorizedException('Instructor account not active');
		}

		if (entityType === 'Administrator') {
			const admin = entity as AdministratorEntity;

			// Check if admin account is locked
			if (admin.isLocked) {
				this.exceptionService.UnauthorizedException(
					'common.auth.adminLocked',
					'Administrator account is locked',
					lang,
				);
			}

			// Check if admin is active
			if (!admin.isActive) {
				this.exceptionService.UnauthorizedException(
					'common.auth.adminInactive',
					'Administrator account is not active',
					lang,
				);
			}
		}
	}

	private buildAuthContext(entity: AuthenticatedEntity, entityType: EntityType): AuthContext {
		const role = this.resolveRole(entity);

		return {
			actorId: entity.id,
			actorRole: role,
			entityType,
		};
	}

	private resolveRole(entity: AuthenticatedEntity): UserRole {
		if (entity instanceof AdministratorEntity) {
			return entity.role === AdminRole.SUPER_ADMIN ? UserRole.SUPER_ADMIN : UserRole.ADMIN;
		}

		if (entity instanceof InstructorEntity) {
			return UserRole.INSTRUCTOR;
		}

		return UserRole.USER;
	}

	private extractLang(request: Request): string | undefined {
		const acceptLanguage = request.headers['accept-language'];
		if (Array.isArray(acceptLanguage)) {
			return acceptLanguage[0];
		}
		return acceptLanguage;
	}
}
