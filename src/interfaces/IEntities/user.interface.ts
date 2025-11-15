import {
	SchoolLevelEnum,
	UserActivationStatusEnum,
	SubscriptionStatusEnum,
} from '@enums/entities-enums';

export interface IUser {
	// Basic Profile
	id?: string;
	firstName: string;
	lastName: string;
	userName: string;
	email: string;
	password?: string;
	dateOfBirth: string;
	profilePictureUrl?: string;
	bio?: string;
	phoneNumber?: string;
	preferredLanguage: string;

	// Location
	countryId: string;
	timezone: string;

	// Education
	schoolLevel: SchoolLevelEnum;

	// Security & Authentication
	emailVerified: boolean;
	emailVerifiedAt?: Date;
	phoneVerified: boolean;
	twoFactorEnabled: boolean;
	lastLoginAt?: Date;
	loginCount: number;
	passwordChangedAt?: Date;

	// Account Status
	activationStatus: UserActivationStatusEnum;

	// Subscription & Access
	subscriptionPlanId?: string;
	subscriptionStatus?: SubscriptionStatusEnum;
	subscriptionStartDate?: Date;
	subscriptionEndDate?: Date;

	// Learning Stats
	totalCoursesEnrolled: number;
	totalCoursesCompleted: number;
	totalCertificates: number;
	totalLearningHours: number;
	averageScore: number;

	// Engagement & Gamification
	lastActiveAt?: Date;
	totalPoints: number;
	level: number;
	streak: number;
	badges?: string[];

	// Preferences & Settings
	notificationPreferences?: Record<string, boolean>;
	privacySettings?: Record<string, boolean>;
	learningGoals?: string[];

	// Social & Referral
	referralCode?: string;
	referredBy?: string;
	totalReferrals: number;

	// Compliance & Legal
	gdprConsent: boolean;
	gdprConsentDate?: Date;
	marketingConsent: boolean;
	termsAccepted: boolean;
	termsAcceptedAt?: Date;
}
