import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entities-enums/instructor.enum';

/**
 * Unified InstructorFilters interface
 * Used across DTOs, queries, and repository methods
 * Single source of truth for instructor filtering
 */
export interface InstructorFilters {
	// Status filters
	availabilityStatus?: InstructorAvailabilityStatusEnum;
	verificationStatus?: InstructorVerificationStatusEnum;
	status?: InstructorStatusEnum;

	// Profile filters
	educationLevel?: InstructorEducationLevelEnum;
	countryId?: string;
	expertiseArea?: string;
	isFeatured?: boolean;

	// Numeric filters
	minRating?: number;
	minStudents?: number;
	minExperienceYear?: number;
	maxExperienceYear?: number;

	// Text search
	search?: string;
}
