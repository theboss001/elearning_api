import { Injectable, ExecutionContext, ForbiddenException, CanActivate } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/decorators/roles.decorator';
import { UserEntity } from '@entities/user.entity';
import { InstructorEntity } from '@entities/instructor.entity';
import { AdministratorEntity, AdminRole } from '@entities/administrator.entity';

/**
 * Supported user roles for authorization
 */
export enum UserRole {
	USER = 'USER',
	INSTRUCTOR = 'INSTRUCTOR',
	ADMIN = 'ADMIN',
	SUPER_ADMIN = 'SUPER_ADMIN',
}

/**
 * Roles Guard
 *
 * Checks if authenticated user has required role(s) to access a route.
 * Must be used AFTER JwtAuthGuard (requires request.user).
 *
 * Role Hierarchy:
 * - SUPER_ADMIN: Full system access
 * - ADMIN: Administrative access
 * - INSTRUCTOR: Can manage courses and content
 * - USER: Basic user access
 *
 * Usage:
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
 * async adminOnlyRoute() { ... }
 */
@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		// Get required roles from @Roles() decorator
		const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		// No roles required - allow access
		if (!requiredRoles || requiredRoles.length === 0) {
			return true;
		}

		const request = context.switchToHttp().getRequest();
		const user = request['user'] as
			| UserEntity
			| InstructorEntity
			| AdministratorEntity
			| undefined;

		// User must be authenticated (JwtAuthGuard should run first)
		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		// Determine user's role
		const userRole = this.getUserRole(user);

		// Check if user has any of the required roles
		const hasRole = requiredRoles.some(role => {
			// Super admin has access to everything
			if (userRole === UserRole.SUPER_ADMIN) {
				return true;
			}

			// Admin has access to admin and below
			if (userRole === UserRole.ADMIN && role !== UserRole.SUPER_ADMIN) {
				return true;
			}

			// Exact role match
			return role === userRole;
		});

		if (!hasRole) {
			throw new ForbiddenException(
				`Insufficient permissions. Required roles: ${requiredRoles.join(', ')}`,
			);
		}

		return true;
	}

	/**
	 * Determine user's role based on entity type
	 * Uses instanceof checks for type safety
	 */
	private getUserRole(user: UserEntity | InstructorEntity | AdministratorEntity): UserRole {
		// Check if administrator (must be checked before UserEntity)
		if (user instanceof AdministratorEntity) {
			// Map administrator roles to UserRole
			if (user.role === AdminRole.SUPER_ADMIN) {
				return UserRole.SUPER_ADMIN;
			}
			return UserRole.ADMIN;
		}

		// Check if instructor (must be checked before UserEntity)
		if (user instanceof InstructorEntity) {
			return UserRole.INSTRUCTOR;
		}

		// Check if user entity
		if (user instanceof UserEntity) {
			return UserRole.USER;
		}

		// Default to USER if entity type is unknown
		return UserRole.USER;
	}
}
