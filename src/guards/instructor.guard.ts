import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserEntity } from '@entities/user.entity';
import { RoleName } from '@entities/role.entity';

/**
 * Instructor Guard
 *
 * Ensures the authenticated user has the INSTRUCTOR base role and an instructor profile.
 * Extends JwtAuthGuard to perform JWT validation first.
 *
 * Use Case: Endpoints that should only be accessible by instructors
 * (e.g., course creation, course management, student grading)
 *
 * @example
 * ```typescript
 * @UseGuards(InstructorGuard)
 * @Post('courses')
 * async createCourse(@Body() courseDto: CreateCourseDto, @CurrentUser() user: UserEntity) {
 *   // Only instructors can create courses
 * }
 * ```
 */
@Injectable()
export class InstructorGuard extends JwtAuthGuard {
	async canActivate(context: ExecutionContext): Promise<boolean> {
		// First, perform JWT authentication
		const isAuthenticated = await super.canActivate(context);

		if (!isAuthenticated) {
			return false;
		}

		// Verify the authenticated entity is an Instructor
		const request = context.switchToHttp().getRequest();
		const user = request['user'] as UserEntity | undefined;

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		if (!user.roles?.some(role => role.name === RoleName.INSTRUCTOR)) {
			throw new ForbiddenException('This endpoint is only accessible to instructors');
		}

		if (!user.instructorProfile) {
			throw new ForbiddenException('This endpoint is only accessible to instructors');
		}

		// Additional instructor-specific checks
		// TODO: Once instructor verification fields are added, uncomment:
		// if (!instructor.isVerified) {
		//   throw new ForbiddenException('Instructor account verification pending');
		// }
		//
		// if (instructor.status !== 'active') {
		//   throw new ForbiddenException(
		//     `Instructor account is ${instructor.status}. Please contact support.`,
		//   );
		// }

		return true;
	}
}
