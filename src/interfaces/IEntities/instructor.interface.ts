import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entities-enums';
import { IBadge, ICourse, ISupportedLanguage, IUser } from '..';

export interface IInstructor {
	id: string;
	instructorCode?: string;
	firstName: string;
	lastName: string;
	fullName?: string;
	bio?: string;
	profilePictureUrl?: string;
	expertiseArea?: string;
	specializations?: string[];
	certifications?: string[];
	experienceYear?: number;
	totalCourses: number;
	publishedCourses: number;
	draftCourses: number;
	totalStudents: number;
	averageCourseRating?: number;
	totalReviews: number;
	teachingStyle?: string;
	contentFormatPreferences?: string[];
	educationLevel: InstructorEducationLevelEnum;
	availabilityStatus: InstructorAvailabilityStatusEnum;
	verificationStatus: InstructorVerificationStatusEnum;
	responseRate?: number;
	averageResponseTime?: number;
	followersCount?: number;
	socialLinks?: Record<string, string>;
	contactEmail?: string;
	website?: string;
	revenue: number;
	countryId?: string;
	payoutAccountId?: string;
	commissionRate: number;
	lastPayoutAt?: Date;
	lifetimeEnrollments: number;
	lastLoginAt?: Date;
	status: InstructorStatusEnum;
	suspensionReason?: string;
	createdBy?: string;
	notes?: string;
	avgCourseCompletionRate?: number;
	featured: boolean;
	aiQualityScore?: number;
	onboardingCompleted: boolean;
	user?: IUser;
	languages: ISupportedLanguage[];
	students: IUser[];
	followers?: IUser[];
	badges?: IBadge[];
	courses?: ICourse[];
	createdAt: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}
