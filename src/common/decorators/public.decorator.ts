import { SetMetadata } from '@nestjs/common';

/**
 * Public Route Decorator
 *
 * Marks a route as public (no authentication required).
 * Skips JwtAuthGuard validation.
 *
 * @example
 * ```typescript
 * @Public()
 * @Get('public-data')
 * async getPublicData() {
 *   return { message: 'Anyone can access this' };
 * }
 * ```
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
