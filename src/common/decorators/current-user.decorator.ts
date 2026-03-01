import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserEntity } from '@entities/user.entity';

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
	(data: keyof UserEntity | undefined, ctx: ExecutionContext) => {
		const request = ctx.switchToHttp().getRequest();
		const user = request.user as UserEntity | undefined;

		if (!user) {
			return undefined;
		}

		if (data) {
			return user[data];
		}

		return user;
	},
);
