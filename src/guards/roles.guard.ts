import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/decorators/roles.decorator';
import { UserEntity } from '@entities/user.entity';
import { RoleName } from '@entities/role.entity';

export enum AppRole {
	STUDENT = RoleName.STUDENT,
	INSTRUCTOR = RoleName.INSTRUCTOR,
	ADMIN = RoleName.ADMIN,
}

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const requiredRoles = this.reflector.getAllAndOverride<AppRole[]>(ROLES_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (!requiredRoles || requiredRoles.length === 0) {
			return true;
		}

		const request = context.switchToHttp().getRequest();
		const user = request['user'] as UserEntity | undefined;

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		const userRoleNames = new Set((user.roles ?? []).map(role => role.name));

		const hasRole = requiredRoles.some(role => userRoleNames.has(role));

		if (!hasRole) {
			throw new ForbiddenException(
				`Insufficient permissions. Required roles: ${requiredRoles.join(', ')}`,
			);
		}

		return true;
	}
}
