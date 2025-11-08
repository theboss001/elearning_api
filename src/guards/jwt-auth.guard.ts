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
import { AdministratorEntity } from '@entities/administrator.entity';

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
			throw new UnauthorizedException('Missing authentication token');
		}

		try {
			// Validate token and get payload
			const payload = await this.jwtService.validateAccessToken(token);

			if (!payload?.sub?.id) {
				throw new UnauthorizedException('Invalid token payload');
			}

			// Get entity type from token (defaults to 'User' for backward compatibility)
			const entityType = (payload.entityType as EntityType) || 'User';

			// Load entity from appropriate repository based on type
			const entity = await this.loadEntity(payload.sub.id, entityType);

			if (!entity) {
				throw new UnauthorizedException(`${entityType} not found`);
			}

			// Additional status checks based on entity type
			await this.validateEntityStatus(entity, entityType);

			// Attach entity to request for use in controllers
			request['user'] = entity;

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
				throw new UnauthorizedException('Administrator account is locked');
			}

			// Check if admin is active
			if (!admin.isActive) {
				throw new UnauthorizedException('Administrator account is not active');
			}
		}
	}
}
