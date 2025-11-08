import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from 'src/decorators/permissions.decorator';
import { UserEntity } from '@entities/user.entity';
import { PermissionEntity } from '@entities/permission.entity';

@Injectable()
export class PermissionGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (!requiredPermissions || requiredPermissions.length === 0) {
			return true;
		}

		const request = context.switchToHttp().getRequest();
		const user = request['user'] as UserEntity | undefined;

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		const permissionSet = this.collectPermissions(user);

		const hasPermission = requiredPermissions.every(permission =>
			permissionSet.has(permission),
		);

		if (!hasPermission) {
			throw new ForbiddenException(
				`Insufficient permissions. Required: ${requiredPermissions.join(', ')}`,
			);
		}

		return true;
	}

	private collectPermissions(user: UserEntity): Set<string> {
		const permissions = new Set<string>();

		const appendPermissions = (entities?: PermissionEntity[]) => {
			if (!entities) return;
			for (const permission of entities) {
				if (permission?.name) {
					permissions.add(permission.name);
				}
			}
		};

		for (const role of user.roles ?? []) {
			appendPermissions(role.permissions);
		}

		for (const adminRole of user.adminRoles ?? []) {
			appendPermissions(adminRole.permissions);
		}

		return permissions;
	}
}
