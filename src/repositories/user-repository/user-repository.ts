import {
	Repository,
	FindManyOptions,
	Between,
	MoreThan,
	LessThan,
	EntityManager,
	FindOneOptions,
	In,
} from 'typeorm';
import { UserEntity } from '@entities/user.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeormRepository } from '@repositories/typeorm-repository';
import {
	UserActivationStatusEnum,
	SubscriptionStatusEnum,
	SchoolLevelEnum,
} from '@enums/entities-enums';
import { RoleEntity, RoleName } from '@entities/role.entity';
import {
	IUserRepository,
	SearchOptions,
	LearningStats,
	LearningProgress,
	UserProfile,
	ReferralStats,
	UserDataExport,
	GrowthStats,
	EngagementStats,
	RetentionStats,
	ConversionStats,
	DemographicsStats,
	SubscriptionData,
} from './user-repository.interface';

@Injectable()
export class UserRepository extends TypeormRepository<UserEntity> implements IUserRepository {
	constructor(
		@InjectRepository(UserEntity)
		private readonly userRepository: Repository<UserEntity>,
	) {
		super(userRepository);
	}

	async assignRoles(userId: string, roles: RoleName[]): Promise<void> {
		if (!roles || roles.length === 0) {
			return;
		}

		const roleEntities = await this.userRepository.manager
			.createQueryBuilder(RoleEntity, 'role')
			.where('role.name IN (:...roles)', { roles })
			.getMany();

		if (roleEntities.length === 0) {
			return;
		}

		await this.userRepository
			.createQueryBuilder()
			.relation(UserEntity, 'roles')
			.of(userId)
			.add(roleEntities.map(role => role.id));
	}

	/**
	 * Ensure user has the INSTRUCTOR role; assign it if missing.
	 */
	async ensureUserHasInstructorRole(userId: string): Promise<void> {
		const user = await this.userRepository.findOne({
			where: { id: userId },
			relations: ['roles'],
		});
		if (!user) throw new NotFoundException(`User with ID ${userId} does not exist`);
		if (user.roles?.some(role => role.name === RoleName.INSTRUCTOR)) return;
		await this.assignRoles(userId, [RoleName.INSTRUCTOR]);
	}

	async findByIdWithAuthRelations(id: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id },
			relations: [
				'role',
				'role.permissions',
				'adminRole',
				'adminRole.permissions',
				'instructorProfile',
				'instructorProfile.languages',
				'instructorProfile.badges',
				'adminProfile',
			],
		});
	}

	async findByEmail(
		email: string,
		includePassword = false,
		relations?: string[],
	): Promise<UserEntity | null> {
		const queryBuilder = this.userRepository
			.createQueryBuilder('user')
			.where('user.email = :email', { email });

		if (includePassword) {
			queryBuilder.addSelect('user.password');
		}

		if (relations && relations.length > 0) {
			relations.forEach(relation => {
				queryBuilder.leftJoinAndSelect(`user.${relation}`, relation);
			});
		}

		return queryBuilder.getOne();
	}

	async findByUserName(userName: string, relations: string[] = []): Promise<UserEntity | null> {
		const params: FindOneOptions<UserEntity> = {
			where: {
				userName: userName,
			},
		};

		if (relations && relations.length > 0) {
			params.relations = relations;
		}

		return this.userRepository.findOne(params);
	}

	async findByEmailOrUserName(identifier: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: [{ email: identifier }, { userName: identifier }],
		});
	}

	async updateLastLogin(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			lastLoginAt: new Date(),
		});
	}

	async incrementLoginCount(userId: string): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				loginCount: () => 'loginCount + 1',
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async updatePassword(userId: string, newPassword: string): Promise<void> {
		await this.userRepository.update(userId, {
			password: newPassword,
			passwordChangedAt: new Date(),
		});
	}

	async verifyEmail(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			emailVerified: true,
			emailVerifiedAt: new Date(),
		});
	}

	async verifyPhone(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			phoneVerified: true,
		});
	}

	async enableTwoFactor(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			twoFactorEnabled: true,
		});
	}

	async disableTwoFactor(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			twoFactorEnabled: false,
		});
	}

	async updateActivationStatus(userId: string, status: UserActivationStatusEnum): Promise<void> {
		await this.userRepository.update(userId, {
			activationStatus: status,
		});
	}

	async activateUser(userId: string): Promise<void> {
		await this.updateActivationStatus(userId, UserActivationStatusEnum.ACTIVE);
	}

	async deactivateUser(userId: string): Promise<void> {
		await this.updateActivationStatus(userId, UserActivationStatusEnum.DEACTIVATED);
	}

	async blockUser(userId: string): Promise<void> {
		await this.updateActivationStatus(userId, UserActivationStatusEnum.BLOCKED);
	}

	async unblockUser(userId: string): Promise<void> {
		await this.updateActivationStatus(userId, UserActivationStatusEnum.ACTIVE);
	}

	async suspendUser(userId: string): Promise<void> {
		await this.updateActivationStatus(userId, UserActivationStatusEnum.SUSPENDED);
	}

	async unsuspendUser(userId: string): Promise<void> {
		await this.updateActivationStatus(userId, UserActivationStatusEnum.ACTIVE);
	}

	async updateSubscription(
		userId: string,
		planId: string,
		status: SubscriptionStatusEnum,
		startDate?: Date,
		endDate?: Date,
	): Promise<void> {
		const updateData: Partial<UserEntity> = {
			subscriptionPlanId: planId,
			subscriptionStatus: status,
		};

		if (startDate) updateData.subscriptionStartDate = startDate;
		if (endDate) updateData.subscriptionEndDate = endDate;

		await this.userRepository.update(userId, updateData);
	}

	async cancelSubscription(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			subscriptionStatus: SubscriptionStatusEnum.CANCELLED,
		});
	}

	async pauseSubscription(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			subscriptionStatus: SubscriptionStatusEnum.PAUSED,
		});
	}

	async resumeSubscription(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			subscriptionStatus: SubscriptionStatusEnum.ACTIVE,
		});
	}

	async getActiveSubscriptions(): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: {
				subscriptionStatus: SubscriptionStatusEnum.ACTIVE,
			},
		});
	}

	async getExpiredSubscriptions(): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: {
				subscriptionStatus: SubscriptionStatusEnum.EXPIRED,
			},
		});
	}

	async getTrialUsers(): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: {
				subscriptionStatus: SubscriptionStatusEnum.TRIAL,
			},
		});
	}

	async updateLearningStats(userId: string, stats: Partial<LearningStats>): Promise<void> {
		await this.userRepository.update(userId, stats);
	}

	async incrementCoursesEnrolled(userId: string): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				totalCoursesEnrolled: () => 'totalCoursesEnrolled + 1',
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async incrementCoursesCompleted(userId: string): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				totalCoursesCompleted: () => 'totalCoursesCompleted + 1',
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async incrementCertificates(userId: string): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				totalCertificates: () => 'totalCertificates + 1',
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async updateAverageScore(userId: string, score: number): Promise<void> {
		await this.userRepository.update(userId, {
			averageScore: score,
		});
	}

	async addLearningHours(userId: string, hours: number): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				totalLearningHours: () => `totalLearningHours + ${hours}`,
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async getTopPerformers(limit = 10): Promise<UserEntity[]> {
		return this.userRepository.find({
			order: {
				averageScore: 'DESC',
				totalCoursesCompleted: 'DESC',
			},
			take: limit,
		});
	}

	async getLearningProgress(userId: string): Promise<LearningProgress> {
		const user = await this.userRepository.findOne({
			where: { id: userId },
		});

		if (!user) {
			throw new Error('User not found');
		}

		const completionRate =
			user.totalCoursesEnrolled > 0
				? (user.totalCoursesCompleted / user.totalCoursesEnrolled) * 100
				: 0;

		return {
			totalCoursesEnrolled: user.totalCoursesEnrolled,
			totalCoursesCompleted: user.totalCoursesCompleted,
			totalCertificates: user.totalCertificates,
			totalLearningHours: user.totalLearningHours,
			averageScore: user.averageScore,
			completionRate,
			currentLevel: user.level,
			totalPoints: user.totalPoints,
			streak: user.streak,
			badges: user.badges || [],
		};
	}

	async updatePoints(userId: string, points: number): Promise<void> {
		await this.userRepository.update(userId, {
			totalPoints: points,
		});
	}

	async addPoints(userId: string, points: number): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				totalPoints: () => `totalPoints + ${points}`,
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async updateLevel(userId: string, level: number): Promise<void> {
		await this.userRepository.update(userId, {
			level,
		});
	}

	async updateStreak(userId: string, streak: number): Promise<void> {
		await this.userRepository.update(userId, {
			streak,
		});
	}

	async addBadge(userId: string, badge: string): Promise<void> {
		const user = await this.userRepository.findOne({
			where: { id: userId },
		});

		if (!user) {
			throw new Error('User not found');
		}

		const badges = user.badges || [];
		if (!badges.includes(badge)) {
			badges.push(badge);
			await this.userRepository.update(userId, {
				badges,
			});
		}
	}

	async removeBadge(userId: string, badge: string): Promise<void> {
		const user = await this.userRepository.findOne({
			where: { id: userId },
		});

		if (!user) {
			throw new Error('User not found');
		}

		const badges = user.badges || [];
		const filteredBadges = badges.filter(b => b !== badge);

		await this.userRepository.update(userId, {
			badges: filteredBadges,
		});
	}

	async updateLastActive(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			lastActiveAt: new Date(),
		});
	}

	async getLeaderboard(limit = 10): Promise<UserEntity[]> {
		return this.userRepository.find({
			order: {
				totalPoints: 'DESC',
				level: 'DESC',
			},
			take: limit,
		});
	}

	async getActiveUsers(days = 7): Promise<UserEntity[]> {
		const cutoffDate = new Date();
		cutoffDate.setDate(cutoffDate.getDate() - days);

		return this.userRepository.find({
			where: {
				lastActiveAt: MoreThan(cutoffDate),
			},
			order: {
				lastActiveAt: 'DESC',
			},
		});
	}

	async updateProfile(userId: string, profileData: Partial<UserProfile>): Promise<void> {
		await this.userRepository.update(userId, profileData);
	}

	async updateNotificationPreferences(
		userId: string,
		preferences: Record<string, boolean>,
	): Promise<void> {
		await this.userRepository.update(userId, {
			notificationPreferences: preferences,
		});
	}

	async updatePrivacySettings(userId: string, settings: Record<string, boolean>): Promise<void> {
		await this.userRepository.update(userId, {
			privacySettings: settings,
		});
	}

	async updateLearningGoals(userId: string, goals: string[]): Promise<void> {
		await this.userRepository.update(userId, {
			learningGoals: goals,
		});
	}

	async updatePreferredLanguage(userId: string, language: string): Promise<void> {
		await this.userRepository.update(userId, {
			preferredLanguage: language,
		});
	}

	async updateTimezone(userId: string, timezone: string): Promise<void> {
		await this.userRepository.update(userId, {
			timezone,
		});
	}

	async generateReferralCode(userId: string): Promise<string> {
		const user = await this.userRepository.findOne({
			where: { id: userId },
		});

		if (!user) {
			throw new Error('User not found');
		}

		if (user.referralCode) {
			return user.referralCode;
		}

		// Generate a unique referral code
		const referralCode = `REF${userId.substring(0, 8).toUpperCase()}`;

		await this.userRepository.update(userId, {
			referralCode,
		});

		return referralCode;
	}

	async setReferredBy(userId: string, referrerId: string): Promise<void> {
		await this.userRepository.update(userId, {
			referredBy: referrerId,
		});
	}

	async incrementReferrals(userId: string): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({
				totalReferrals: () => 'totalReferrals + 1',
			})
			.where('id = :id', { id: userId })
			.execute();
	}

	async getReferrals(userId: string): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: {
				referredBy: userId,
			},
		});
	}

	async getReferralStats(userId: string): Promise<ReferralStats> {
		const user = await this.userRepository.findOne({
			where: { id: userId },
		});

		if (!user) {
			throw new Error('User not found');
		}

		return {
			totalReferrals: user.totalReferrals,
			referralCode: user.referralCode || '',
			referredBy: user.referredBy,
		};
	}

	async updateGdprConsent(userId: string, consent: boolean): Promise<void> {
		await this.userRepository.update(userId, {
			gdprConsent: consent,
			gdprConsentDate: consent ? new Date() : null,
		});
	}

	async updateMarketingConsent(userId: string, consent: boolean): Promise<void> {
		await this.userRepository.update(userId, {
			marketingConsent: consent,
		});
	}

	async acceptTerms(userId: string): Promise<void> {
		await this.userRepository.update(userId, {
			termsAcceptedAt: new Date(),
		});
	}

	async getUsersRequiringConsent(): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: {
				gdprConsent: false,
			},
		});
	}

	async exportUserData(userId: string): Promise<UserDataExport> {
		const user = await this.getUserWithAllRelations(userId);

		if (!user) {
			throw new Error('User not found');
		}

		return {
			user,
			courses: user.courses || [],
			certificates: user.certificates || [],
			orders: user.orders || [],
			quizResponses: user.quizResponses || [],
		};
	}

	async findUsersByCountry(
		countryId: string,
		options?: FindManyOptions<UserEntity>,
	): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: { countryId },
			...options,
		});
	}

	async findUsersBySchoolLevel(schoolLevel: SchoolLevelEnum): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: { schoolLevel },
		});
	}

	async findUsersBySubscriptionStatus(status: SubscriptionStatusEnum): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: { subscriptionStatus: status },
		});
	}

	async findUsersByActivationStatus(status: UserActivationStatusEnum): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: { activationStatus: status },
		});
	}

	async findUsersByDateRange(startDate: Date, endDate: Date): Promise<UserEntity[]> {
		return this.userRepository.find({
			where: {
				createdAt: Between(startDate, endDate),
			},
		});
	}

	async findInactiveUsers(daysSinceLastActive: number): Promise<UserEntity[]> {
		const cutoffDate = new Date();
		cutoffDate.setDate(cutoffDate.getDate() - daysSinceLastActive);

		return this.userRepository.find({
			where: {
				lastActiveAt: LessThan(cutoffDate),
			},
		});
	}

	async searchUsers(searchTerm: string, options?: SearchOptions): Promise<UserEntity[]> {
		const queryBuilder = this.userRepository
			.createQueryBuilder('user')
			.where('user.firstName ILIKE :search', {
				search: `%${searchTerm}%`,
			})
			.orWhere('user.lastName ILIKE :search', {
				search: `%${searchTerm}%`,
			})
			.orWhere('user.userName ILIKE :search', {
				search: `%${searchTerm}%`,
			})
			.orWhere('user.email ILIKE :search', {
				search: `%${searchTerm}%`,
			});

		if (options?.limit) {
			queryBuilder.limit(options.limit);
		}

		if (options?.offset) {
			queryBuilder.offset(options.offset);
		}

		return queryBuilder.getMany();
	}

	async getUserWithCourses(userId: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id: userId },
			relations: ['courses', 'courses.userCourse'],
		});
	}

	async getUserWithCertificates(userId: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id: userId },
			relations: ['certificates', 'certificates.certificate'],
		});
	}

	async getUserWithOrders(userId: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id: userId },
			relations: ['orders'],
		});
	}

	async getUserWithQuizResponses(userId: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id: userId },
			relations: ['quizResponses', 'quizResponses.quiz'],
		});
	}

	async getUserWithCountry(userId: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id: userId },
			relations: ['country'],
		});
	}

	async getUserWithAllRelations(userId: string): Promise<UserEntity | null> {
		return this.userRepository.findOne({
			where: { id: userId },
			relations: [
				'country',
				'courses',
				'courses.userCourse',
				'certificates',
				'certificates.certificate',
				'orders',
				'quizResponses',
				'quizResponses.quiz',
			],
		});
	}

	async findByIds(userIds: string[]): Promise<Pick<UserEntity, 'id'>[]> {
		if (userIds.length === 0) return [];
		return this.userRepository.find({
			where: { id: In(userIds) },
			select: ['id'],
		});
	}

	async bulkUpdateStatus(userIds: string[], status: UserActivationStatusEnum): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({ activationStatus: status })
			.where('id IN (:...ids)', { ids: userIds })
			.execute();
	}

	async bulkUpdateSubscription(
		userIds: string[],
		subscriptionData: Partial<SubscriptionData>,
	): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set(subscriptionData)
			.where('id IN (:...ids)', { ids: userIds })
			.execute();
	}

	async bulkDeleteUsers(userIds: string[]): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.delete()
			.where('id IN (:...ids)', { ids: userIds })
			.execute();
	}

	async bulkSoftDeleteUsers(userIds: string[]): Promise<void> {
		await this.userRepository
			.createQueryBuilder()
			.update(UserEntity)
			.set({ deletedAt: new Date() })
			.where('id IN (:...ids)', { ids: userIds })
			.execute();
	}

	async bulkExportUsers(userIds: string[]): Promise<UserDataExport[]> {
		const users = await this.userRepository
			.createQueryBuilder('user')
			.leftJoinAndSelect('user.country', 'country')
			.leftJoinAndSelect('user.courses', 'courses')
			.leftJoinAndSelect('courses.userCourse', 'userCourse')
			.leftJoinAndSelect('user.certificates', 'certificates')
			.leftJoinAndSelect('certificates.certificate', 'certificate')
			.leftJoinAndSelect('user.orders', 'orders')
			.leftJoinAndSelect('user.quizResponses', 'quizResponses')
			.leftJoinAndSelect('quizResponses.quiz', 'quiz')
			.where('user.id IN (:...userIds)', { userIds })
			.getMany();

		return users.map(user => ({
			user,
			courses: user.courses || [],
			certificates: user.certificates || [],
			orders: user.orders || [],
			quizResponses: user.quizResponses || [],
		}));
	}

	async getUserGrowthStats(startDate: Date, endDate: Date): Promise<GrowthStats> {
		const [totalUsers, newUsers] = await Promise.all([
			this.userRepository.count(),
			this.userRepository.count({
				where: {
					createdAt: Between(startDate, endDate),
				},
			}),
		]);

		const growthRate = totalUsers > 0 ? (newUsers / totalUsers) * 100 : 0;

		return {
			totalUsers,
			newUsers,
			growthRate,
			period: `${startDate.toISOString()} to ${endDate.toISOString()}`,
		};
	}

	async getUserEngagementStats(): Promise<EngagementStats> {
		const [activeUsers, users] = await Promise.all([
			this.userRepository.count({
				where: {
					lastActiveAt: MoreThan(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
				},
			}),
			this.userRepository.find({
				select: ['totalPoints', 'level'],
			}),
		]);

		const totalPoints = users.reduce((sum, user) => sum + user.totalPoints, 0);
		const averageLevel =
			users.length > 0 ? users.reduce((sum, user) => sum + user.level, 0) / users.length : 0;

		return {
			activeUsers,
			averageSessionTime: 0, // This would need additional tracking
			totalPoints,
			averageLevel,
		};
	}

	async getUserRetentionStats(): Promise<RetentionStats> {
		// This is a simplified implementation - in practice, you'd need more sophisticated tracking
		const now = new Date();
		const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
		const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
		const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

		const [dailyActive, weeklyActive, monthlyActive] = await Promise.all([
			this.userRepository.count({
				where: {
					lastActiveAt: MoreThan(oneDayAgo),
				},
			}),
			this.userRepository.count({
				where: {
					lastActiveAt: MoreThan(oneWeekAgo),
				},
			}),
			this.userRepository.count({
				where: {
					lastActiveAt: MoreThan(oneMonthAgo),
				},
			}),
		]);

		const totalUsers = await this.userRepository.count();

		return {
			dailyRetention: totalUsers > 0 ? (dailyActive / totalUsers) * 100 : 0,
			weeklyRetention: totalUsers > 0 ? (weeklyActive / totalUsers) * 100 : 0,
			monthlyRetention: totalUsers > 0 ? (monthlyActive / totalUsers) * 100 : 0,
		};
	}

	async getUserConversionStats(): Promise<ConversionStats> {
		const [totalUsers, activeUsers, paidUsers] = await Promise.all([
			this.userRepository.count(),
			this.userRepository.count({
				where: {
					activationStatus: UserActivationStatusEnum.ACTIVE,
				},
			}),
			this.userRepository.count({
				where: {
					subscriptionStatus: SubscriptionStatusEnum.ACTIVE,
				},
			}),
		]);

		return {
			registrationToActive: totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0,
			freeToPaid: activeUsers > 0 ? (paidUsers / activeUsers) * 100 : 0,
			trialToPaid: 0, // This would need additional tracking
		};
	}

	async getUserDemographics(): Promise<DemographicsStats> {
		const users = await this.userRepository.find({
			select: ['countryId', 'schoolLevel', 'dateOfBirth'],
		});

		const byCountry: Record<string, number> = {};
		const bySchoolLevel: Record<string, number> = {};
		const byAgeGroup: Record<string, number> = {};

		users.forEach(user => {
			// Country stats
			if (user.countryId) {
				byCountry[user.countryId] = (byCountry[user.countryId] || 0) + 1;
			}

			// School level stats
			if (user.schoolLevel) {
				bySchoolLevel[user.schoolLevel] = (bySchoolLevel[user.schoolLevel] || 0) + 1;
			}

			// Age group stats (simplified)
			if (user.dateOfBirth) {
				const age = new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear();
				let ageGroup = '';
				if (age < 18) ageGroup = 'Under 18';
				else if (age < 25) ageGroup = '18-24';
				else if (age < 35) ageGroup = '25-34';
				else if (age < 45) ageGroup = '35-44';
				else if (age < 55) ageGroup = '45-54';
				else ageGroup = '55+';

				byAgeGroup[ageGroup] = (byAgeGroup[ageGroup] || 0) + 1;
			}
		});

		return {
			byCountry,
			bySchoolLevel,
			byAgeGroup,
		};
	}

	async updateRefreshToken(userId: string, refreshToken: string): Promise<void> {
		await this.userRepository.update(userId, {
			refreshToken,
		});
	}
}
