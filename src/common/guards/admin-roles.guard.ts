import { ADMIN_ROLES_KEY } from "@common/decorators";
import { AdminRoleName } from "@entities/admin-role.entity";
import { UserEntity } from "@entities/user.entity";
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";


@Injectable()
export class AdminRolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const requiredAdminRoles = this.reflector.getAllAndOverride<AdminRoleName[]>(
			ADMIN_ROLES_KEY,
			[context.getHandler(), context.getClass()],
		);

		if (!requiredAdminRoles || requiredAdminRoles.length === 0) {
			return true;
		}

		const request = context.switchToHttp().getRequest();
		const user = request['user'] as UserEntity | undefined;

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		const adminRoleNames = new Set((user.adminRoles ?? []).map(role => role.name));

		// Super admin has access to all admin roles
		if (adminRoleNames.has(AdminRoleName.SUPER_ADMIN)) {
			return true;
		}

		const hasRequiredRole = requiredAdminRoles.some(role => adminRoleNames.has(role));

		if (!hasRequiredRole) {
			throw new ForbiddenException(
				`Insufficient administrative permissions. Required admin roles: ${requiredAdminRoles.join(
					', ',
				)}`,
			);
		}

		return true;
	}
}
