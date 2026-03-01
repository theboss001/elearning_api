import {
	FindOptionsWhere,
	FindManyOptions,
	FindOneOptions,
	UpdateResult,
	DeleteResult,
	DeepPartial,
} from 'typeorm';
import { UserEntity } from '@entities/user.entity';
import { PaginationOptions, PaginatedResult } from '../typeorm-repository/typeorm-repository';
import {
	UserActivationStatusEnum,
	SubscriptionStatusEnum,
	SchoolLevelEnum,
} from '@enums/entities-enums';
import { UserCourseEntity } from '@entities/user-course.entity';
import { CertificateEntity } from '@entities/certificate.entity';
import { OrderEntity } from '@entities/order.entity';
import { UserQuizEntity } from '@entities/user-quiz.entity';

export interface UserFilters {
	countryId?: string;
	schoolLevel?: SchoolLevelEnum;
	activationStatus?: UserActivationStatusEnum;
	subscriptionStatus?: SubscriptionStatusEnum;
	hasSubscription?: boolean;
	isActive?: boolean;
	search?: string;
	dateFrom?: Date;
	dateTo?: Date;
}

export interface SearchOptions {
	fields?: string[];
	limit?: number;
	offset?: number;
}

export interface LearningStats {
	totalCoursesEnrolled?: number;
	totalCoursesCompleted?: number;
	totalCertificates?: number;
	totalLearningHours?: number;
	averageScore?: number;
}

export interface LearningProgress {
	totalCoursesEnrolled: number;
	totalCoursesCompleted: number;
	totalCertificates: number;
	totalLearningHours: number;
	averageScore: number;
	completionRate: number;
	currentLevel: number;
	totalPoints: number;
	streak: number;
	badges: string[];
}

export interface UserProfile {
	firstName?: string;
	lastName?: string;
	userName?: string;
	email?: string;
	dateOfBirth?: string;
	profilePictureUrl?: string;
	bio?: string;
	phoneNumber?: string;
	preferredLanguage?: string;
	timezone?: string;
	schoolLevel?: SchoolLevelEnum;
}

export interface ReferralStats {
	totalReferrals: number;
	referralCode: string;
	referredBy?: string;
}

export interface UserDataExport {
	user: UserEntity;
	courses: UserCourseEntity[];
	certificates: CertificateEntity[];
	orders: OrderEntity[];
	quizResponses: UserQuizEntity[];
}

export interface GrowthStats {
	totalUsers: number;
	newUsers: number;
	growthRate: number;
	period: string;
}

export interface EngagementStats {
	activeUsers: number;
	averageSessionTime: number;
	totalPoints: number;
	averageLevel: number;
}

export interface RetentionStats {
	dailyRetention: number;
	weeklyRetention: number;
	monthlyRetention: number;
}

export interface ConversionStats {
	registrationToActive: number;
	freeToPaid: number;
	trialToPaid: number;
}

export interface DemographicsStats {
	byCountry: Record<string, number>;
	bySchoolLevel: Record<string, number>;
	byAgeGroup: Record<string, number>;
}

export interface SubscriptionData {
	subscriptionPlanId?: string;
	subscriptionStatus?: SubscriptionStatusEnum;
	subscriptionStartDate?: Date;
	subscriptionEndDate?: Date;
}

export interface CreateUserData {
	user: DeepPartial<UserEntity>;
	profile?: Partial<UserProfile>;
	subscription?: Partial<SubscriptionData>;
}

export interface UpdateUserData {
	user?: DeepPartial<UserEntity>;
	profile?: Partial<UserProfile>;
	subscription?: Partial<SubscriptionData>;
	learningStats?: Partial<LearningStats>;
}

export interface IUserRepository {
	// Base CRUD Operations (inherited from IBaseRepository)
	findAll(
		options?: FindManyOptions<UserEntity> & PaginationOptions,
	): Promise<UserEntity[] | PaginatedResult<UserEntity>>;
	findById(id: string, options?: FindOneOptions<UserEntity>): Promise<UserEntity | null>;
	findOne(
		criteria: FindOptionsWhere<UserEntity>,
		options?: FindOneOptions<UserEntity>,
	): Promise<UserEntity | null>;
	findBy(
		criteria: FindOptionsWhere<UserEntity>,
		options?: FindManyOptions<UserEntity>,
	): Promise<UserEntity[]>;
	create(entityData: DeepPartial<UserEntity>): Promise<UserEntity>;
	createMany(entitiesData: DeepPartial<UserEntity>[]): Promise<UserEntity[]>;
	updateById(id: string, updateData: DeepPartial<UserEntity>): Promise<UserEntity | null>;
	updateBy(
		criteria: FindOptionsWhere<UserEntity>,
		updateData: DeepPartial<UserEntity>,
	): Promise<UpdateResult>;
	deleteById(id: string): Promise<DeleteResult>;
	deleteBy(criteria: FindOptionsWhere<UserEntity>): Promise<DeleteResult>;
	softDeleteById(id: string): Promise<UpdateResult>;
	count(criteria?: FindOptionsWhere<UserEntity>): Promise<number>;
	exists(criteria: FindOptionsWhere<UserEntity>): Promise<boolean>;

	// Authentication & Security Methods
	findByEmail(email: string, includePassword?: boolean): Promise<UserEntity | null>;
	findByUserName(userName: string): Promise<UserEntity | null>;
	findByEmailOrUserName(identifier: string): Promise<UserEntity | null>;
	updateLastLogin(userId: string): Promise<void>;
	incrementLoginCount(userId: string): Promise<void>;
	updatePassword(userId: string, newPassword: string): Promise<void>;
	verifyEmail(userId: string): Promise<void>;
	verifyPhone(userId: string): Promise<void>;
	enableTwoFactor(userId: string): Promise<void>;
	disableTwoFactor(userId: string): Promise<void>;

	// User Status & Activation Methods
	updateActivationStatus(userId: string, status: UserActivationStatusEnum): Promise<void>;
	activateUser(userId: string): Promise<void>;
	deactivateUser(userId: string): Promise<void>;
	blockUser(userId: string): Promise<void>;
	unblockUser(userId: string): Promise<void>;
	suspendUser(userId: string): Promise<void>;
	unsuspendUser(userId: string): Promise<void>;

	// Subscription Management Methods
	updateSubscription(
		userId: string,
		planId: string,
		status: SubscriptionStatusEnum,
		startDate?: Date,
		endDate?: Date,
	): Promise<void>;
	cancelSubscription(userId: string): Promise<void>;
	pauseSubscription(userId: string): Promise<void>;
	resumeSubscription(userId: string): Promise<void>;
	getActiveSubscriptions(): Promise<UserEntity[]>;
	getExpiredSubscriptions(): Promise<UserEntity[]>;
	getTrialUsers(): Promise<UserEntity[]>;

	// Learning Progress & Statistics Methods
	updateLearningStats(userId: string, stats: Partial<LearningStats>): Promise<void>;
	incrementCoursesEnrolled(userId: string): Promise<void>;
	incrementCoursesCompleted(userId: string): Promise<void>;
	incrementCertificates(userId: string): Promise<void>;
	updateAverageScore(userId: string, score: number): Promise<void>;
	addLearningHours(userId: string, hours: number): Promise<void>;
	getTopPerformers(limit?: number): Promise<UserEntity[]>;
	getLearningProgress(userId: string): Promise<LearningProgress>;

	// Gamification & Engagement Methods
	updatePoints(userId: string, points: number): Promise<void>;
	addPoints(userId: string, points: number): Promise<void>;
	updateLevel(userId: string, level: number): Promise<void>;
	updateStreak(userId: string, streak: number): Promise<void>;
	addBadge(userId: string, badge: string): Promise<void>;
	removeBadge(userId: string, badge: string): Promise<void>;
	updateLastActive(userId: string): Promise<void>;
	getLeaderboard(limit?: number): Promise<UserEntity[]>;
	getActiveUsers(days?: number): Promise<UserEntity[]>;

	// Profile & Preferences Methods
	updateProfile(userId: string, profileData: Partial<UserProfile>): Promise<void>;
	updateNotificationPreferences(
		userId: string,
		preferences: Record<string, boolean>,
	): Promise<void>;
	updatePrivacySettings(userId: string, settings: Record<string, boolean>): Promise<void>;
	updateLearningGoals(userId: string, goals: string[]): Promise<void>;
	updatePreferredLanguage(userId: string, language: string): Promise<void>;
	updateTimezone(userId: string, timezone: string): Promise<void>;

	// Referral System Methods
	generateReferralCode(userId: string): Promise<string>;
	setReferredBy(userId: string, referrerId: string): Promise<void>;
	incrementReferrals(userId: string): Promise<void>;
	getReferrals(userId: string): Promise<UserEntity[]>;
	getReferralStats(userId: string): Promise<ReferralStats>;

	// Compliance & Legal Methods
	updateGdprConsent(userId: string, consent: boolean): Promise<void>;
	updateMarketingConsent(userId: string, consent: boolean): Promise<void>;
	acceptTerms(userId: string): Promise<void>;
	getUsersRequiringConsent(): Promise<UserEntity[]>;
	exportUserData(userId: string): Promise<UserDataExport>;

	// Advanced Query Methods
	findUsersByCountry(
		countryId: string,
		options?: FindManyOptions<UserEntity>,
	): Promise<UserEntity[]>;
	findUsersBySchoolLevel(schoolLevel: SchoolLevelEnum): Promise<UserEntity[]>;
	findUsersBySubscriptionStatus(status: SubscriptionStatusEnum): Promise<UserEntity[]>;
	findUsersByActivationStatus(status: UserActivationStatusEnum): Promise<UserEntity[]>;
	findUsersByDateRange(startDate: Date, endDate: Date): Promise<UserEntity[]>;
	findInactiveUsers(daysSinceLastActive: number): Promise<UserEntity[]>;
	searchUsers(searchTerm: string, options?: SearchOptions): Promise<UserEntity[]>;

	// Relationship-Based Methods
	getUserWithCourses(userId: string): Promise<UserEntity | null>;
	getUserWithCertificates(userId: string): Promise<UserEntity | null>;
	getUserWithOrders(userId: string): Promise<UserEntity | null>;
	getUserWithQuizResponses(userId: string): Promise<UserEntity | null>;
	getUserWithCountry(userId: string): Promise<UserEntity | null>;
	getUserWithAllRelations(userId: string): Promise<UserEntity | null>;

	// Bulk Operations Methods
	findByIds(userIds: string[]): Promise<Pick<UserEntity, 'id'>[]>;
	bulkUpdateStatus(userIds: string[], status: UserActivationStatusEnum): Promise<void>;
	bulkUpdateSubscription(
		userIds: string[],
		subscriptionData: Partial<SubscriptionData>,
	): Promise<void>;
	bulkDeleteUsers(userIds: string[]): Promise<void>;
	bulkSoftDeleteUsers(userIds: string[]): Promise<void>;
	bulkExportUsers(userIds: string[]): Promise<UserDataExport[]>;

	// Analytics & Reporting Methods
	getUserGrowthStats(startDate: Date, endDate: Date): Promise<GrowthStats>;
	getUserEngagementStats(): Promise<EngagementStats>;
	getUserRetentionStats(): Promise<RetentionStats>;
	getUserConversionStats(): Promise<ConversionStats>;
	getUserDemographics(): Promise<DemographicsStats>;
}
