import { AppRole } from '@common/guards/roles.guard';
import { SetMetadata } from '@nestjs/common';

/**
 * Roles Decorator
 *
 * Specifies which user roles can access a route.
 * Must be used with JwtAuthGuard and RolesGuard.
 *
 * @param roles - One or more AppRole values
 *
 * @example
 * ```typescript
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles(AppRole.ADMIN)
 * @Delete(':id')
 * async deleteUser(@Param('id') id: string) {
 *   // Only admins and super admins can delete users
 * }
 * ```
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);
