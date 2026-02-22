import { ApiPropertyOptional } from '@nestjs/swagger';
import { InstructorResponseDto } from './instructor-response.dto';

/**
 * DTO for full instructor profile
 *
 * @class InstructorFullProfileDto
 * @extends {InstructorResponseDto}
 * @description Extended instructor response DTO that includes all related entities
 * such as user, country, languages, badges, courses, students, followers, and quizzes.
 * Used for detailed instructor profile views.
 *
 * @example
 * ```typescript
 * const profile: InstructorFullProfileDto = {
 *   ...instructorResponseFields,
 *   user: { id: '...', email: '...' },
 *   country: { id: '...', name: 'USA' },
 *   languages: [{ id: '...', name: 'English' }],
 *   badges: [{ id: '...', name: 'Expert' }],
 *   courses: [{ id: '...', title: 'Course 1' }],
 *   students: [{ id: '...', name: 'Student 1' }],
 *   followers: [{ id: '...', name: 'User 1' }],
 *   quizzes: [{ id: '...', title: 'Quiz 1' }]
 * };
 * ```
 */
export class InstructorFullProfileDto extends InstructorResponseDto {
	@ApiPropertyOptional({
		description: 'User associated with the instructor',
	})
	user?: Record<string, unknown>;

	@ApiPropertyOptional({
		description: 'Country where the instructor is based',
	})
	country?: Record<string, unknown>;

	@ApiPropertyOptional({
		description: 'Languages supported by the instructor',
		isArray: true,
	})
	languages?: Record<string, unknown>[];

	@ApiPropertyOptional({
		description: 'Badges earned by the instructor',
		isArray: true,
	})
	badges?: Record<string, unknown>[];

	@ApiPropertyOptional({
		description: 'Courses created by the instructor',
		isArray: true,
	})
	courses?: Record<string, unknown>[];

	@ApiPropertyOptional({
		description: 'Students enrolled in instructor courses',
		isArray: true,
	})
	students?: Record<string, unknown>[];

	@ApiPropertyOptional({
		description: 'Users following the instructor',
		isArray: true,
	})
	followers?: Record<string, unknown>[];

	@ApiPropertyOptional({
		description: 'Quizzes created by the instructor',
		isArray: true,
	})
	quizzes?: Record<string, unknown>[];
}
