import { ApiPropertyOptional } from '@nestjs/swagger';
import { InstructorResponseDto } from './instructor-response.dto';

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
