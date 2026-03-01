import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entities-enums/instructor.enum';

/**
 * DTO for instructor response
 *
 * @class InstructorResponseDto
 * @description Standard instructor response DTO containing all public instructor information.
 * Used for API responses that return instructor data.
 *
 * @example
 * ```typescript
 * const instructor: InstructorResponseDto = {
 *   id: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
 *   instructorCode: 'INST-2024-001',
 *   userId: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   bio: 'Experienced software engineer...',
 *   status: InstructorStatusEnum.ACTIVE,
 *   averageRating: 4.7,
 *   totalStudents: 5000,
 *   createdAt: new Date()
 * };
 * ```
 */
export class InstructorResponseDto {
	@ApiProperty({
		description: 'Unique identifier of the instructor',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	id: string;

	@ApiProperty({
		description: 'Unique instructor code',
		example: 'INST-2024-001',
	})
	instructorCode: string;

	@ApiProperty({
		description: 'User ID associated with the instructor',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	userId: string;

	@ApiPropertyOptional({
		description: 'Country ID where the instructor is based',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	countryId?: string;

	@ApiPropertyOptional({
		description: 'First name of the instructor',
		example: 'John',
	})
	firstName?: string;

	@ApiPropertyOptional({
		description: 'Last name of the instructor',
		example: 'Doe',
	})
	lastName?: string;

	@ApiPropertyOptional({
		description: 'Display name or nickname',
		example: 'JohnnyDev',
	})
	displayName?: string;

	@ApiPropertyOptional({
		description: 'Professional title',
		example: 'Senior Software Engineer',
	})
	title?: string;

	@ApiPropertyOptional({
		description: 'Short biography of the instructor',
		example: 'Experienced software engineer with 10+ years in web development',
	})
	bio?: string;

	@ApiPropertyOptional({
		description: 'Profile picture URL',
		example: 'https://example.com/profile.jpg',
	})
	profilePicture?: string;

	@ApiPropertyOptional({
		description: 'Cover image URL',
		example: 'https://example.com/cover.jpg',
	})
	coverImage?: string;

	@ApiPropertyOptional({
		description: 'Highest education level achieved',
		enum: InstructorEducationLevelEnum,
		example: InstructorEducationLevelEnum.BACHELOR_DEGREE,
	})
	educationLevel?: InstructorEducationLevelEnum;

	@ApiPropertyOptional({
		description: 'Area of expertise',
		example: 'Web Development',
	})
	expertiseArea?: string;

	@ApiPropertyOptional({
		description: 'Years of teaching experience',
		example: 5,
	})
	yearsOfExperience?: number;

	@ApiPropertyOptional({
		description: 'Availability status',
		enum: InstructorAvailabilityStatusEnum,
		example: InstructorAvailabilityStatusEnum.ACTIVE,
	})
	availabilityStatus?: InstructorAvailabilityStatusEnum;

	@ApiPropertyOptional({
		description: 'Verification status',
		enum: InstructorVerificationStatusEnum,
		example: InstructorVerificationStatusEnum.VERIFIED,
	})
	verificationStatus?: InstructorVerificationStatusEnum;

	@ApiProperty({
		description: 'Instructor status',
		enum: InstructorStatusEnum,
		example: InstructorStatusEnum.ACTIVE,
	})
	status: InstructorStatusEnum;

	@ApiPropertyOptional({
		description: 'Average rating from students',
		example: 4.7,
	})
	averageRating?: number;

	@ApiPropertyOptional({
		description: 'Total number of reviews',
		example: 150,
	})
	totalReviews?: number;

	@ApiPropertyOptional({
		description: 'Total number of students',
		example: 5000,
	})
	totalStudents?: number;

	@ApiPropertyOptional({
		description: 'Number of courses created',
		example: 12,
	})
	totalCourses?: number;

	@ApiPropertyOptional({
		description: 'Total revenue earned',
		example: 50000.0,
	})
	totalRevenue?: number;

	@ApiPropertyOptional({
		description: 'Number of followers',
		example: 1200,
	})
	followersCount?: number;

	@ApiPropertyOptional({
		description: 'Whether the instructor is featured',
		example: true,
	})
	isFeatured?: boolean;

	@ApiPropertyOptional({
		description: 'Website URL',
		example: 'https://johndoe.com',
	})
	websiteUrl?: string;

	@ApiPropertyOptional({
		description: 'LinkedIn profile URL',
		example: 'https://linkedin.com/in/johndoe',
	})
	linkedinUrl?: string;

	@ApiPropertyOptional({
		description: 'Twitter profile URL',
		example: 'https://twitter.com/johndoe',
	})
	twitterUrl?: string;

	@ApiPropertyOptional({
		description: 'Facebook profile URL',
		example: 'https://facebook.com/johndoe',
	})
	facebookUrl?: string;

	@ApiPropertyOptional({
		description: 'YouTube channel URL',
		example: 'https://youtube.com/@johndoe',
	})
	youtubeUrl?: string;

	@ApiProperty({
		description: 'Record creation date',
		example: '2023-01-01T12:00:00Z',
	})
	createdAt: Date;

	@ApiPropertyOptional({
		description: 'Record last update date',
		example: '2023-01-01T12:00:00Z',
	})
	updatedAt?: Date;

	@ApiPropertyOptional({
		description: 'Record deletion date (soft delete)',
		example: '2023-01-01T12:00:00Z',
	})
	deletedAt?: Date;
}
