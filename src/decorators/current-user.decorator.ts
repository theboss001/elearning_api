import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserEntity } from '@entities/user.entity';
import { InstructorEntity } from '@entities/instructor.entity';

/**
 * Current User Decorator
 *
 * Extracts authenticated user from request object.
 * Requires JwtAuthGuard to run first (populates request.user).
 *
 * @example
 * ```typescript
 * @UseGuards(JwtAuthGuard)
 * @Get('profile')
 * async getProfile(@CurrentUser() user: UserEntity) {
 *   return {
 *     id: user.id,
 *     email: user.email,
 *     userName: user.userName,
 *   };
 * }
 * ```
 *
 * @example With optional property extraction
 * ```typescript
 * @Get('my-id')
 * async getMyId(@CurrentUser('id') userId: string) {
 *   return { userId };
 * }
 * ```
 */
export const CurrentUser = createParamDecorator(
	(data: keyof UserEntity | keyof InstructorEntity | undefined, ctx: ExecutionContext) => {
		const request = ctx.switchToHttp().getRequest();
		const user = request.user as UserEntity | InstructorEntity;

		// If property name is specified, return that property
		if (data && user) {
			return user[data];
		}

		// Otherwise return the full user object
		return user;
	},
);
