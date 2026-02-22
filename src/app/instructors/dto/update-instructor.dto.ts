import { ApiPropertyOptional } from '@nestjs/swagger';
import {
	IsString,
	IsEmail,
	IsEnum,
	IsArray,
	IsOptional,
	IsInt,
	IsBoolean,
	IsUUID,
	MinLength,
	MaxLength,
	Min,
	IsUrl,
	IsNumber,
	Max,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
	InstructorEducationLevelEnum,
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
} from '@enums/entities-enums';

/**
 * DTO for updating an instructor
 *
 * @class UpdateInstructorDto
 * @description Data transfer object for instructor updates. All fields are optional,
 * allowing partial updates. Validates each field when provided.
 *
 * @example
 * ```typescript
 * const dto: UpdateInstructorDto = {
 *   bio: 'Updated bio...',
 *   expertiseArea: 'Full Stack Development',
 *   availabilityStatus: InstructorAvailabilityStatusEnum.BUSY,
 *   featured: true
 * };
 * ```
 */
export class UpdateInstructorDto {
	@ApiPropertyOptional({
		description: 'First name',
		example: 'John',
		minLength: 2,
		maxLength: 100,
	})
	@IsOptional()
	@IsString()
	@MinLength(2)
	@MaxLength(100)
	@Transform(({ value }) => value?.trim())
	firstName?: string;

	@ApiPropertyOptional({
		description: 'Last name',
		example: 'Doe',
		minLength: 2,
		maxLength: 100,
	})
	@IsOptional()
	@IsString()
	@MinLength(2)
	@MaxLength(100)
	@Transform(({ value }) => value?.trim())
	lastName?: string;

	@ApiPropertyOptional({
		description: 'Bio/description',
		example: 'Experienced software engineer with 10+ years in web development',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	bio?: string;

	@ApiPropertyOptional({
		description: 'Profile picture URL',
		example: 'https://example.com/profile.jpg',
	})
	@IsOptional()
	@IsUrl()
	profilePictureUrl?: string;

	@ApiPropertyOptional({
		description: 'Expertise area',
		example: 'Web Development',
		maxLength: 255,
	})
	@IsOptional()
	@IsString()
	@MaxLength(255)
	@Transform(({ value }) => value?.trim())
	expertiseArea?: string;

	@ApiPropertyOptional({
		description: 'Specializations',
		example: ['JavaScript', 'React', 'Node.js'],
		type: [String],
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@Transform(({ value }) =>
		Array.isArray(value) ? value.map((v: string) => v?.trim()).filter(Boolean) : value,
	)
	specializations?: string[];

	@ApiPropertyOptional({
		description: 'Country ID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsOptional()
	@IsUUID()
	countryId?: string;

	@ApiPropertyOptional({
		description: 'Education level',
		enum: InstructorEducationLevelEnum,
		example: InstructorEducationLevelEnum.BACHELOR_DEGREE,
	})
	@IsOptional()
	@IsEnum(InstructorEducationLevelEnum)
	educationLevel?: InstructorEducationLevelEnum;

	@ApiPropertyOptional({
		description: 'Certifications',
		example: ['AWS Certified', 'Google Cloud Professional'],
		type: [String],
	})
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	@Transform(({ value }) =>
		Array.isArray(value) ? value.map((v: string) => v?.trim()).filter(Boolean) : value,
	)
	certifications?: string[];

	@ApiPropertyOptional({
		description: 'Years of experience',
		example: 5,
		minimum: 0,
	})
	@IsOptional()
	@IsInt()
	@Min(0)
	experienceYear?: number;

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
		description: 'Availability status',
		enum: InstructorAvailabilityStatusEnum,
		example: InstructorAvailabilityStatusEnum.ACTIVE,
	})
	@IsOptional()
	@IsEnum(InstructorAvailabilityStatusEnum)
	availabilityStatus?: InstructorAvailabilityStatusEnum;

	@ApiPropertyOptional({
		description: 'Verification status',
		enum: InstructorVerificationStatusEnum,
		example: InstructorVerificationStatusEnum.VERIFIED,
	})
	@IsOptional()
	@IsEnum(InstructorVerificationStatusEnum)
	verificationStatus?: InstructorVerificationStatusEnum;

	@ApiPropertyOptional({
		description: 'Instructor status',
		enum: InstructorStatusEnum,
		example: InstructorStatusEnum.ACTIVE,
	})
	@IsOptional()
	@IsEnum(InstructorStatusEnum)
	status?: InstructorStatusEnum;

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
		description: 'Featured status',
		example: false,
	})
	@IsOptional()
	@IsBoolean()
	featured?: boolean;

	@ApiPropertyOptional({
		description: 'Commission rate (percentage)',
		example: 30,
		minimum: 0,
		maximum: 100,
	})
	@IsOptional()
	@IsNumber()
	@Min(0)
	@Max(100)
	commissionRate?: number;

	@ApiPropertyOptional({
		description: 'Suspension reason',
		example: 'Violated terms of service',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	suspensionReason?: string;

	@ApiPropertyOptional({
		description: 'Notes',
		example: 'Internal notes about the instructor',
	})
	@IsOptional()
	@IsString()
	@Transform(({ value }) => value?.trim())
	notes?: string;

	@ApiPropertyOptional({
		description: 'Onboarding completed',
		example: true,
	})
	@IsOptional()
	@IsBoolean()
	onboardingCompleted?: boolean;
}
