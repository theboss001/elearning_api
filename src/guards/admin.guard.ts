import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AdministratorEntity, AdminStatus } from '@entities/administrator.entity';

/**
 * Admin Guard
 *
 * Ensures the authenticated entity is an Administrator (internal staff).
 * Validates against AdministratorEntity with proper status and lock checks.
 *
 * Use Case: Admin panel endpoints, system configuration, user management
 *
 * @example
 * ```typescript
 * @UseGuards(AdminGuard)
 * @Get('admin/users')
 * async getAllUsers(@CurrentUser() admin: AdministratorEntity) {
 *   // Only admins can view all users
 * }
 * ```
 *
 * @example With specific admin role
 * ```typescript
 * @UseGuards(AdminGuard, RolesGuard)
 * @Roles(UserRole.SUPER_ADMIN)
 * @Delete('admin/users/:id')
 * async deleteUser(@Param('id') id: string) {
 *   // Only super admins can delete users
 * }
 * ```
 */
@Injectable()
export class AdminGuard extends JwtAuthGuard {
	async canActivate(context: ExecutionContext): Promise<boolean> {
		// First, perform JWT authentication (loads appropriate entity)
		const isAuthenticated = await super.canActivate(context);

		if (!isAuthenticated) {
			return false;
		}

		const request = context.switchToHttp().getRequest();
		const entity = request['user'];

		if (!entity) {
			throw new ForbiddenException('Authentication required');
		}

		// Check if entity is AdministratorEntity
		if (!(entity instanceof AdministratorEntity)) {
			throw new ForbiddenException('Admin access required');
		}

		const admin = entity as AdministratorEntity;

		// Additional admin-specific checks
		if (admin.status !== AdminStatus.ACTIVE) {
			throw new ForbiddenException('Administrator account is not active');
		}

		if (admin.isLocked) {
			throw new ForbiddenException('Administrator account is locked');
		}

		return true;
	}
}
