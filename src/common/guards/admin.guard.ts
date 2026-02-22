import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserEntity } from '@entities/user.entity';
import { RoleName } from '@entities/role.entity';

/**
 * Admin Guard
 *
 * Ensures the authenticated user has the ADMIN base role.
 *
 * Use Case: Admin panel endpoints, system configuration, user management
 *
 * @example
 * ```typescript
 * @UseGuards(AdminGuard)
 * @Get('admin/users')
 * async getAllUsers(@CurrentUser() admin: UserEntity) {
 *   // Only admins can view all users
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
		const user = request['user'] as UserEntity | undefined;

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		if (!user.roles?.some(role => role.name === RoleName.ADMIN)) {
			throw new ForbiddenException('Administrator privileges required');
		}

		return true;
	}
}
