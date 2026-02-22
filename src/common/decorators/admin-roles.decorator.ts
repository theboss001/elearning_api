import { SetMetadata } from '@nestjs/common';
import { AdminRoleName } from '@entities/admin-role.entity';

export const ADMIN_ROLES_KEY = 'admin_roles';
export const AdminRoles = (...roles: AdminRoleName[]) => SetMetadata(ADMIN_ROLES_KEY, roles);
