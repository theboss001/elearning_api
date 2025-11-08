export enum InstructorAvailabilityStatusEnum {
	ACTIVE = 'active',
	INACTIVE = 'inactive',
	SUSPENDED = 'suspended',
	PENDING_VERIFICATION = 'pending_verification',
}

export enum InstructorVerificationStatusEnum {
	PENDING = 'pending',
	VERIFIED = 'verified',
	REJECTED = 'rejected',
}

export enum InstructorStatusEnum {
	ACTIVE = 'active',
	BANNED = 'banned',
	DELETED = 'deleted',
}

export enum InstructorEducationLevelEnum {
	HIGH_SCHOOL = 'high_school',
	ASSOCIATE_DEGREE = 'associate_degree',
	BACHELOR_DEGREE = 'bachelor_degree',
	MASTER_DEGREE = 'master_degree',
	DOCTORAL_DEGREE = 'doctoral_degree',
	PROFESSIONAL_CERTIFICATION = 'professional_certification',
	SELF_TAUGHT = 'self_taught',
	OTHER = 'other',
}
