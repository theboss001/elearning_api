import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entites-enums/instructor.enum';

export interface InstructorFilters {
	availabilityStatus?: InstructorAvailabilityStatusEnum;
	verificationStatus?: InstructorVerificationStatusEnum;
	status?: InstructorStatusEnum;
	educationLevel?: InstructorEducationLevelEnum;
	countryId?: string;
	expertiseArea?: string;
	isFeatured?: boolean;
	minRating?: number;
	minStudents?: number;
	search?: string;
}
