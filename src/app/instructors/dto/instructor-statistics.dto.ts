import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for instructor statistics
 *
 * @class InstructorStatisticsDto
 * @description Contains comprehensive statistics about instructors on the platform,
 * including counts, averages, and distributions across various dimensions.
 *
 * @example
 * ```typescript
 * const stats: InstructorStatisticsDto = {
 *   totalInstructors: 500,
 *   activeInstructors: 450,
 *   verifiedInstructors: 400,
 *   pendingVerification: 50,
 *   featuredInstructors: 25,
 *   averageRating: 4.5,
 *   totalStudents: 100000,
 *   totalCourses: 2000,
 *   distributionByEducationLevel: { BACHELOR_DEGREE: 200 },
 *   distributionByCountry: { 'United States': 200 },
 *   topExpertiseAreas: { 'Web Development': 150 }
 * };
 * ```
 */
export class InstructorStatisticsDto {
	@ApiProperty({
		description: 'Total number of instructors',
		example: 500,
	})
	totalInstructors: number;

	@ApiProperty({
		description: 'Number of active instructors',
		example: 450,
	})
	activeInstructors: number;

	@ApiProperty({
		description: 'Number of verified instructors',
		example: 400,
	})
	verifiedInstructors: number;

	@ApiProperty({
		description: 'Number of pending verification instructors',
		example: 50,
	})
	pendingVerification: number;

	@ApiProperty({
		description: 'Number of featured instructors',
		example: 25,
	})
	featuredInstructors: number;

	@ApiProperty({
		description: 'Average rating across all instructors',
		example: 4.5,
	})
	averageRating: number;

	@ApiProperty({
		description: 'Total number of students across all instructors',
		example: 100000,
	})
	totalStudents: number;

	@ApiProperty({
		description: 'Total number of courses created',
		example: 2000,
	})
	totalCourses: number;

	@ApiProperty({
		description: 'Distribution by education level',
		example: {
			HIGH_SCHOOL: 50,
			BACHELOR_DEGREE: 200,
			MASTER_DEGREE: 150,
			PHD: 100,
		},
	})
	distributionByEducationLevel: Record<string, number>;

	@ApiProperty({
		description: 'Distribution by country',
		example: {
			'United States': 200,
			'United Kingdom': 100,
			France: 80,
		},
	})
	distributionByCountry: Record<string, number>;

	@ApiProperty({
		description: 'Top expertise areas',
		example: {
			'Web Development': 150,
			'Data Science': 100,
			'Mobile Development': 80,
		},
	})
	topExpertiseAreas: Record<string, number>;
}
