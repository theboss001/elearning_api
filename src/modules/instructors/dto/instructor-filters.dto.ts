import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entities-enums/instructor.enum';

/**
 * InstructorFiltersDto - API input validation layer
 *
 * This DTO implements the InstructorFilters interface from @interfaces/queries
 * All properties must match the shared InstructorFilters interface to ensure
 * consistency between API inputs, queries, and repository filters.
 *
 * @see InstructorFilters in src/interfaces/queries/instructor-queries.interface.ts
 */
export class InstructorFiltersDto {
	@ApiPropertyOptional({
		description: 'Filter by availability status',
		enum: InstructorAvailabilityStatusEnum,
		example: InstructorAvailabilityStatusEnum.ACTIVE,
	})
	@IsOptional()
	@IsEnum(InstructorAvailabilityStatusEnum)
	availabilityStatus?: InstructorAvailabilityStatusEnum;

	@ApiPropertyOptional({
		description: 'Filter by verification status',
		enum: InstructorVerificationStatusEnum,
		example: InstructorVerificationStatusEnum.VERIFIED,
	})
	@IsOptional()
	@IsEnum(InstructorVerificationStatusEnum)
	verificationStatus?: InstructorVerificationStatusEnum;

	@ApiPropertyOptional({
		description: 'Filter by instructor status',
		enum: InstructorStatusEnum,
		example: InstructorStatusEnum.ACTIVE,
	})
	@IsOptional()
	@IsEnum(InstructorStatusEnum)
	status?: InstructorStatusEnum;

	@ApiPropertyOptional({
		description: 'Filter by education level',
		enum: InstructorEducationLevelEnum,
		example: InstructorEducationLevelEnum.BACHELOR_DEGREE,
	})
	@IsOptional()
	@IsEnum(InstructorEducationLevelEnum)
	educationLevel?: InstructorEducationLevelEnum;

	@ApiPropertyOptional({
		description: 'Filter by country ID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsOptional()
	@IsString()
	countryId?: string;

	@ApiPropertyOptional({
		description: 'Filter by expertise area',
		example: 'Web Development',
	})
	@IsOptional()
	@IsString()
	expertiseArea?: string;

	@ApiPropertyOptional({
		description: 'Filter by featured instructors',
		example: true,
	})
	@IsOptional()
	@Transform(({ value }) => {
		if (value === 'true') return true;
		if (value === 'false') return false;
		return value;
	})
	@IsBoolean()
	isFeatured?: boolean;

	@ApiPropertyOptional({
		description: 'Filter by minimum average rating',
		example: 4.0,
		minimum: 0,
		maximum: 5,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	@Min(0)
	@Max(5)
	minRating?: number;

	@ApiPropertyOptional({
		description: 'Filter by minimum total students',
		example: 100,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	@Min(0)
	minStudents?: number;

	@ApiPropertyOptional({
		description: 'Filter by minimum years of experience',
		example: 5,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	@Min(0)
	minExperienceYear?: number;

	@ApiPropertyOptional({
		description: 'Filter by maximum years of experience',
		example: 20,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	@Min(0)
	maxExperienceYear?: number;

	@ApiPropertyOptional({
		description: 'Text search in instructor name, bio, or expertise',
		example: 'John Doe',
	})
	@IsOptional()
	@IsString()
	search?: string;
}
