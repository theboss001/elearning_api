import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { InstructorEntity } from '@entities/instructor.entity';

/**
 * Instructor Guard
 *
 * Ensures the authenticated entity is an Instructor.
 * Extends JwtAuthGuard to perform JWT validation first.
 *
 * Use Case: Endpoints that should only be accessible by instructors
 * (e.g., course creation, course management, student grading)
 *
 * @example
 * ```typescript
 * @UseGuards(InstructorGuard)
 * @Post('courses')
 * async createCourse(
 *   @Body() courseDto: CreateCourseDto,
 *   @CurrentUser() instructor: InstructorEntity,
 * ) {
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
		const instructor = request['user'];

		if (!instructor) {
			throw new ForbiddenException('Authentication required');
		}

		// Check if it's an InstructorEntity
		if (!(instructor instanceof InstructorEntity)) {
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
