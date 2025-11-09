import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserEntity } from '@entities/user.entity';

/**
 * User Guard
 *
 * Ensures the authenticated entity is a User (not Instructor or Admin).
 * Extends JwtAuthGuard to perform JWT validation first.
 *
 * Use Case: Endpoints that should only be accessible by regular users
 * (e.g., user enrollment, user profile updates, user-specific actions)
 *
 * @example
 * ```typescript
 * @UseGuards(UserGuard)
 * @Post('courses/:id/enroll')
 * async enrollInCourse(
 *   @Param('id') courseId: string,
 *   @CurrentUser() user: UserEntity,
 * ) {
 *   // Only regular users can enroll in courses
 * }
 * ```
 */
@Injectable()
export class UserGuard extends JwtAuthGuard {
	async canActivate(context: ExecutionContext): Promise<boolean> {
		// First, perform JWT authentication
		const isAuthenticated = await super.canActivate(context);

		if (!isAuthenticated) {
			return false;
		}

		// Verify the authenticated entity is a User
		const request = context.switchToHttp().getRequest();
		const user = request['user'];

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		// Check if it's a UserEntity (not InstructorProfileEntity or Admin)
		if (!(user instanceof UserEntity)) {
			throw new ForbiddenException('This endpoint is only accessible to users');
		}

		// Additional user-specific checks can be added here
		// e.g., email verification, account status, etc.
		if (!user.emailVerified) {
			throw new ForbiddenException('Email verification required');
		}

		return true;
	}
}
