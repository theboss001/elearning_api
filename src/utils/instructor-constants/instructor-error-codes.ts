/**
 * Instructor error codes for consistent error handling
 */
export enum InstructorErrorCodes {
	INSTRUCTOR_NOT_FOUND = 'INSTRUCTOR_NOT_FOUND',
	INSTRUCTOR_CODE_NOT_FOUND = 'INSTRUCTOR_CODE_NOT_FOUND',
	INSTRUCTOR_ALREADY_EXISTS = 'INSTRUCTOR_ALREADY_EXISTS',
	INSTRUCTOR_CODE_ALREADY_EXISTS = 'INSTRUCTOR_CODE_ALREADY_EXISTS',
	INSTRUCTOR_NOT_VERIFIED = 'INSTRUCTOR_NOT_VERIFIED',
	INSTRUCTOR_SUSPENDED = 'INSTRUCTOR_SUSPENDED',
	INSTRUCTOR_BANNED = 'INSTRUCTOR_BANNED',
	INSTRUCTOR_INACTIVE = 'INSTRUCTOR_INACTIVE',
	INVALID_INSTRUCTOR_CODE = 'INVALID_INSTRUCTOR_CODE',
	INSTRUCTOR_VALIDATION_ERROR = 'INSTRUCTOR_VALIDATION_ERROR',
	USER_ALREADY_INSTRUCTOR = 'USER_ALREADY_INSTRUCTOR',
	INVALID_VERIFICATION_STATUS = 'INVALID_VERIFICATION_STATUS',
	INVALID_EDUCATION_LEVEL = 'INVALID_EDUCATION_LEVEL',
	MINIMUM_RATING_NOT_MET = 'MINIMUM_RATING_NOT_MET',
	NO_INSTRUCTORS_FOUND = 'NO_INSTRUCTORS_FOUND',
}

/**
 * Instructor translation keys mapped to error codes
 */
export const InstructorTranslationKeys: Record<InstructorErrorCodes, string> = {
	[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND]: 'common.instructors.notFound',
	[InstructorErrorCodes.INSTRUCTOR_CODE_NOT_FOUND]: 'common.instructors.codeNotFound',
	[InstructorErrorCodes.INSTRUCTOR_ALREADY_EXISTS]: 'common.instructors.alreadyExists',
	[InstructorErrorCodes.INSTRUCTOR_CODE_ALREADY_EXISTS]:
		'common.instructors.codeAlreadyExists',
	[InstructorErrorCodes.INSTRUCTOR_NOT_VERIFIED]: 'common.instructors.notVerified',
	[InstructorErrorCodes.INSTRUCTOR_SUSPENDED]: 'common.instructors.suspended',
	[InstructorErrorCodes.INSTRUCTOR_BANNED]: 'common.instructors.banned',
	[InstructorErrorCodes.INSTRUCTOR_INACTIVE]: 'common.instructors.inactive',
	[InstructorErrorCodes.INVALID_INSTRUCTOR_CODE]: 'common.instructors.invalidCode',
	[InstructorErrorCodes.INSTRUCTOR_VALIDATION_ERROR]: 'common.instructors.validationError',
	[InstructorErrorCodes.USER_ALREADY_INSTRUCTOR]: 'common.instructors.userAlreadyInstructor',
	[InstructorErrorCodes.INVALID_VERIFICATION_STATUS]:
		'common.instructors.invalidVerificationStatus',
	[InstructorErrorCodes.INVALID_EDUCATION_LEVEL]: 'common.instructors.invalidEducationLevel',
	[InstructorErrorCodes.MINIMUM_RATING_NOT_MET]: 'common.instructors.minimumRatingNotMet',
	[InstructorErrorCodes.NO_INSTRUCTORS_FOUND]: 'common.instructors.noInstructorsFound',
};
