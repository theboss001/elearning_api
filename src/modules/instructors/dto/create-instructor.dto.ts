import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
	IsString,
	IsEmail,
	IsOptional,
	IsArray,
	IsEnum,
	IsUrl,
	Min,
	MaxLength,
	MinLength,
	IsUUID,
	IsInt,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
	InstructorEducationLevelEnum,
	InstructorAvailabilityStatusEnum,
} from '@enums/entities-enums';

/**
 * DTO for creating a new instructor
 *
 * @class CreateInstructorDto
 * @description Data transfer object for instructor creation. Validates all required and optional
 * fields for creating a new instructor profile. The instructor is linked to an existing user account.
 *
 * @example
 * ```typescript
 * const dto: CreateInstructorDto = {
 *   userId: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   bio: 'Experienced software engineer...',
 *   profilePictureUrl: 'https://example.com/profile.jpg',
 *   expertiseArea: 'Web Development',
 *   specializations: ['JavaScript', 'React', 'Node.js'],
 *   countryId: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
 *   educationLevel: InstructorEducationLevelEnum.BACHELOR_DEGREE,
 *   certifications: ['AWS Certified'],
 *   experienceYear: 5
 * };
 * ```
 */
export class CreateInstructorDto {
	@ApiProperty({
		description: 'User ID to associate with the instructor',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	userId: string;

	@ApiProperty({
		description: 'First name',
		example: 'John',
		minLength: 2,
		maxLength: 100,
	})
	@IsString()
	@MinLength(2)
	@MaxLength(100)
	@Transform(({ value }) => value?.trim())
	firstName: string;

	@ApiProperty({
		description: 'Last name',
		example: 'Doe',
		minLength: 2,
		maxLength: 100,
	})
	@IsString()
	@MinLength(2)
	@MaxLength(100)
	@Transform(({ value }) => value?.trim())
	lastName: string;

	@ApiPropertyOptional({
		description: 'Bio/description',
		example: 'Experienced software engineer with 10+ years in web development',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	bio?: string;

	@ApiProperty({
		description: 'Profile picture URL',
		example: 'https://example.com/profile.jpg',
	})
	@IsUrl()
	profilePictureUrl: string;

	@ApiProperty({
		description: 'Expertise area',
		example: 'Web Development',
		maxLength: 255,
	})
	@IsString()
	@MaxLength(255)
	@Transform(({ value }) => value?.trim())
	expertiseArea: string;

	@ApiProperty({
		description: 'Specializations',
		example: ['JavaScript', 'React', 'Node.js'],
		type: [String],
	})
	@IsArray()
	@IsString({ each: true })
	@Transform(({ value }) =>
		Array.isArray(value) ? value.map((v: string) => v?.trim()).filter(Boolean) : value,
	)
	specializations: string[];

	@ApiProperty({
		description: 'Country ID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	countryId: string;

	@ApiProperty({
		description: 'Education level',
		enum: InstructorEducationLevelEnum,
		example: InstructorEducationLevelEnum.BACHELOR_DEGREE,
	})
	@IsEnum(InstructorEducationLevelEnum)
	educationLevel: InstructorEducationLevelEnum;

	@ApiProperty({
		description: 'Certifications',
		example: ['AWS Certified', 'Google Cloud Professional'],
		type: [String],
	})
	@IsArray()
	@IsString({ each: true })
	@Transform(({ value }) =>
		Array.isArray(value) ? value.map((v: string) => v?.trim()).filter(Boolean) : value,
	)
	certifications: string[];

	@ApiProperty({
		description: 'Years of experience',
		example: 5,
		minimum: 0,
	})
	@IsInt()
	@Min(0)
	experienceYear: number;

	@ApiPropertyOptional({
		description: 'Timezone',
		example: 'America/New_York',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	timezone?: string;

	@ApiPropertyOptional({
		description: 'Teaching style',
		example: 'Interactive and hands-on approach',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	teachingStyle?: string;

	@ApiPropertyOptional({
		description: 'Content format preferences',
		example: ['Video', 'Interactive', 'Text'],
		type: [String],
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@Transform(({ value }) =>
		Array.isArray(value) ? value.map((v: string) => v?.trim()).filter(Boolean) : value,
	)
	contentFormatPreferences?: string[];

	@ApiPropertyOptional({
		description: 'Contact email',
		example: 'instructor@example.com',
	})
	@IsOptional()
	@IsEmail()
	contactEmail?: string;

	@ApiPropertyOptional({
		description: 'Website URL',
		example: 'https://johndoe.com',
	})
	@IsOptional()
	@IsUrl()
	website?: string;

	@ApiPropertyOptional({
		description: 'Social media links',
		example: {
			twitter: 'https://twitter.com/johndoe',
			linkedin: 'https://linkedin.com/in/johndoe',
		},
	})
	@IsOptional()
	socialLinks?: Record<string, string>;

	@ApiPropertyOptional({
		description: 'Language IDs',
		example: ['a1b2c3d4-e5f6-7890-1234-567890abcdef'],
		type: [String],
	})
	@IsOptional()
	@IsArray()
	@IsUUID('4', { each: true })
	languageIds?: string[];

	@ApiPropertyOptional({
		description: 'Availability status',
		enum: InstructorAvailabilityStatusEnum,
		example: InstructorAvailabilityStatusEnum.ACTIVE,
	})
	@IsOptional()
	@IsEnum(InstructorAvailabilityStatusEnum)
	availabilityStatus?: InstructorAvailabilityStatusEnum;

	// 'featured' field removed - should only be set by admins through update endpoint

	@ApiPropertyOptional({
		description: 'Notes',
		example: 'Internal notes about the instructor',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	notes?: string;

	@ApiPropertyOptional({
		description: 'User password for authentication',
		example: 'password123',
	})
	@IsOptional()
	@IsString()
	@MinLength(8)
	@MaxLength(100)
	@Transform(({ value }) => value?.trim())
	password?: string;
}
