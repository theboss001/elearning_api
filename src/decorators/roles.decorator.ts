import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../guards/roles.guard';

/**
 * Roles Decorator
 *
 * Specifies which user roles can access a route.
 * Must be used with JwtAuthGuard and RolesGuard.
 *
 * @param roles - One or more UserRole values
 *
 * @example
 * ```typescript
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
 * @Delete(':id')
 * async deleteUser(@Param('id') id: string) {
 *   // Only admins and super admins can delete users
 * }
 * ```
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
