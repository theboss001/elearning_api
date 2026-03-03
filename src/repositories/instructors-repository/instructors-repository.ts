import { Repository, FindOptionsWhere, EntityManager } from 'typeorm';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
	TypeormRepository,
	PaginationOptions,
	PaginatedResult,
} from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';
import { InstructorFilters } from '@interfaces/queries';
import {
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
} from '@enums/entities-enums/instructor.enum';

/** Data required to create an instructor; fields with entity defaults are omitted. */
export interface CreateInstructorRepositoryData {
	userId: string;
	firstName: string;
	lastName: string;
	profilePictureUrl?: string | null;
	expertiseArea?: string;
	specializations: string[];
	countryId: string;
	educationLevel: InstructorProfileEntity['educationLevel'];
	certifications: string[];
	experienceYear?: number;
	bio?: string | null;
	timezone?: string | null;
	teachingStyle?: string | null;
	contentFormatPreferences?: string[];
	contactEmail?: string | null;
	website?: string | null;
	socialLinks?: Record<string, string>;
	availabilityStatus?: InstructorProfileEntity['availabilityStatus'];
	notes?: string | null;
	featured?: boolean;
}

@Injectable()
export class InstructorsRepository
	extends TypeormRepository<InstructorProfileEntity>
	implements IBaseRepository<InstructorProfileEntity>
{
	constructor(
		@InjectRepository(InstructorProfileEntity)
		private readonly instructorsRepository: Repository<InstructorProfileEntity>,
	) {
		super(instructorsRepository);
	}

	async findByUserId(
		userId: string,
		options?: {
			loadRelations?: boolean;
		},
	): Promise<InstructorProfileEntity | null> {
		const relations = options?.loadRelations ? ['user', 'languages', 'country', 'badges'] : [];

		return this.instructorsRepository.findOne({
			where: {
				user: { id: userId },
			},
			relations,
		});
	}

	async findByEmailOrContactEmail(
		email: string,
		options?: { loadRelations?: boolean },
	): Promise<InstructorProfileEntity | null> {
		const queryBuilder = this.instructorsRepository
			.createQueryBuilder('instructor')
			.leftJoinAndSelect('instructor.user', 'user')
			.leftJoinAndSelect('user.roles', 'roles')
			.leftJoinAndSelect('roles.permissions', 'rolePermissions')
			.leftJoinAndSelect('user.adminRoles', 'adminRoles')
			.leftJoinAndSelect('adminRoles.permissions', 'adminRolePermissions');

		queryBuilder.addSelect('user.password');

		if (options?.loadRelations) {
			queryBuilder.leftJoinAndSelect('instructor.country', 'country');
			queryBuilder.leftJoinAndSelect('instructor.languages', 'languages');
			queryBuilder.leftJoinAndSelect('instructor.badges', 'badges');
		}

		return await queryBuilder
			.where('LOWER(instructor.contact_email) = LOWER(:email)', { email })
			.orWhere('LOWER(user.email) = LOWER(:email)', { email })
			.getOne();
	}

	/**
	 * Get all instructors with optional filtering and pagination
	 */
	async getAllInstructors(
		filters?: InstructorFilters,
		pagination?: PaginationOptions,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const queryBuilder = this.instructorsRepository.createQueryBuilder('instructor');

		if (filters) {
			if (filters.countryId) {
				queryBuilder.andWhere('instructor.countryId = :countryId', {
					countryId: filters.countryId,
				});
			}

			if (filters.expertiseArea) {
				queryBuilder.andWhere('instructor.expertiseArea = :expertiseArea', {
					expertiseArea: filters.expertiseArea,
				});
			}

			if (filters.verificationStatus) {
				queryBuilder.andWhere('instructor.verificationStatus = :verificationStatus', {
					verificationStatus: filters.verificationStatus,
				});
			}

			if (filters.availabilityStatus) {
				queryBuilder.andWhere('instructor.availabilityStatus = :availabilityStatus', {
					availabilityStatus: filters.availabilityStatus,
				});
			}

			if (filters.status) {
				queryBuilder.andWhere('instructor.status = :status', {
					status: filters.status,
				});
			}

			if (filters.minExperienceYear !== undefined) {
				queryBuilder.andWhere('instructor.experienceYear >= :minExperience', {
					minExperience: filters.minExperienceYear,
				});
			}

			if (filters.maxExperienceYear !== undefined) {
				queryBuilder.andWhere('instructor.experienceYear <= :maxExperience', {
					maxExperience: filters.maxExperienceYear,
				});
			}

			if (filters.minRating !== undefined) {
				queryBuilder.andWhere('instructor.averageCourseRating >= :minRating', {
					minRating: filters.minRating,
				});
			}

			if (filters.isFeatured !== undefined) {
				queryBuilder.andWhere('instructor.featured = :featured', {
					featured: filters.isFeatured,
				});
			}

			if (filters.minStudents !== undefined) {
				queryBuilder.andWhere('instructor.totalStudents >= :minStudents', {
					minStudents: filters.minStudents,
				});
			}

			if (filters.educationLevel) {
				queryBuilder.andWhere('instructor.educationLevel = :educationLevel', {
					educationLevel: filters.educationLevel,
				});
			}

			if (filters.search) {
				queryBuilder.andWhere(
					'(instructor.firstName ILIKE :search OR instructor.lastName ILIKE :search OR instructor.expertiseArea ILIKE :search)',
					{ search: `%${filters.search}%` },
				);
			}
		}

		// Apply ordering - respect pagination parameters or use default
		if (pagination?.orderBy) {
			const direction = pagination.orderDirection || 'DESC';
			// Map camelCase field names to database column names
			const columnName = this.mapFieldToColumn(pagination.orderBy);
			queryBuilder.orderBy(`instructor.${columnName}`, direction);
		} else {
			queryBuilder.orderBy('instructor.createdAt', 'DESC');
		}

		// Apply pagination
		if (pagination?.page && pagination?.limit) {
			const offset = (pagination.page - 1) * pagination.limit;
			queryBuilder.skip(offset).take(pagination.limit);

			const [data, total] = await queryBuilder.getManyAndCount();

			return {
				data,
				total,
				page: pagination.page,
				limit: pagination.limit,
				totalPages: Math.ceil(total / pagination.limit),
			};
		}

		const data = await queryBuilder.getMany();
		return data;
	}

	/**
	 * Get instructor by instructor code
	 */
	async getInstructorByCode(instructorCode: string): Promise<InstructorProfileEntity | null> {
		return await this.instructorsRepository.findOne({
			where: {
				instructorCode,
			} as FindOptionsWhere<InstructorProfileEntity>,
			relations: ['country', 'languages', 'badges', 'courses'],
		});
	}

	/**
	 * Get instructors by country
	 */
	async getInstructorsByCountry(
		countryId: string,
		pagination?: PaginationOptions,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const queryBuilder = this.instructorsRepository
			.createQueryBuilder('instructor')
			.where('instructor.countryId = :countryId', {
				countryId,
			})
			.orderBy('instructor.averageCourseRating', 'DESC');

		if (pagination?.page && pagination?.limit) {
			const offset = (pagination.page - 1) * pagination.limit;
			queryBuilder.skip(offset).take(pagination.limit);

			const [data, total] = await queryBuilder.getManyAndCount();

			return {
				data,
				total,
				page: pagination.page,
				limit: pagination.limit,
				totalPages: Math.ceil(total / pagination.limit),
			};
		}

		return await queryBuilder.getMany();
	}

	/**
	 * Get instructors by expertise area
	 */
	async getInstructorsByExpertise(expertiseArea: string): Promise<InstructorProfileEntity[]> {
		return await this.findBy({ expertiseArea } as FindOptionsWhere<InstructorProfileEntity>, {
			relations: ['country', 'badges'],
			order: { averageCourseRating: 'DESC' },
		});
	}

	/**
	 * Get featured instructors
	 */
	async getFeaturedInstructors(limit?: number): Promise<InstructorProfileEntity[]> {
		const queryBuilder = this.instructorsRepository
			.createQueryBuilder('instructor')
			.where('instructor.featured = :featured', {
				featured: true,
			})
			.andWhere('instructor.verificationStatus = :verified', {
				verified: InstructorVerificationStatusEnum.VERIFIED,
			})
			.orderBy('instructor.averageCourseRating', 'DESC')
			.addOrderBy('instructor.totalStudents', 'DESC');

		if (limit) {
			queryBuilder.limit(limit);
		}

		return await queryBuilder.getMany();
	}

	/**
	 * Get top-rated instructors
	 */
	async getTopRatedInstructors(limit: number = 10): Promise<InstructorProfileEntity[]> {
		return await this.instructorsRepository
			.createQueryBuilder('instructor')
			.where('instructor.verificationStatus = :verified', {
				verified: InstructorVerificationStatusEnum.VERIFIED,
			})
			.andWhere('instructor.averageCourseRating IS NOT NULL')
			.andWhere('instructor.totalReviews >= :minReviews', {
				minReviews: 5,
			})
			.orderBy('instructor.averageCourseRating', 'DESC')
			.addOrderBy('instructor.totalReviews', 'DESC')
			.limit(limit)
			.getMany();
	}

	/**
	 * Get instructor with full profile (all relations) by instructor code
	 */
	async getInstructorFullProfile(instructorCode: string): Promise<InstructorProfileEntity | null> {
		return await this.instructorsRepository.findOne({
			where: {
				instructorCode,
			} as FindOptionsWhere<InstructorProfileEntity>,
			relations: [
				'country',
				'languages',
				'badges',
				'courses',
				'quizzes',
				'students',
				'followers',
				'user',
			],
		});
	}

	/**
	 * Get instructor with courses
	 */
	async getInstructorWithCourses(id: string): Promise<InstructorProfileEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { id } as FindOptionsWhere<InstructorProfileEntity>,
			relations: ['courses', 'country'],
		});
	}

	/**
	 * Get instructor with students
	 */
	async getInstructorWithStudents(id: string): Promise<InstructorProfileEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { id } as FindOptionsWhere<InstructorProfileEntity>,
			relations: ['students', 'country'],
		});
	}

	/**
	 * Get instructor with followers
	 */
	async getInstructorWithFollowers(id: string): Promise<InstructorProfileEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { id } as FindOptionsWhere<InstructorProfileEntity>,
			relations: ['followers', 'country'],
		});
	}

	/**
	 * Search instructors by name or expertise
	 */
	async searchInstructors(
		searchTerm: string,
		limit: number = 10,
	): Promise<InstructorProfileEntity[]> {
		return await this.instructorsRepository
			.createQueryBuilder('instructor')
			.where(
				'(instructor.firstName ILIKE :search OR instructor.lastName ILIKE :search OR instructor.expertiseArea ILIKE :search OR instructor.bio ILIKE :search)',
				{ search: `%${searchTerm}%` },
			)
			.andWhere('instructor.verificationStatus = :verified', {
				verified: InstructorVerificationStatusEnum.VERIFIED,
			})
			.orderBy('instructor.averageCourseRating', 'DESC')
			.limit(limit)
			.getMany();
	}

	/**
	 * Get instructors pending verification
	 */
	async getPendingVerificationInstructors(): Promise<InstructorProfileEntity[]> {
		return await this.findBy(
			{
				verificationStatus: InstructorVerificationStatusEnum.PENDING,
			} as FindOptionsWhere<InstructorProfileEntity>,
			{
				relations: ['country'],
				order: { createdAt: 'ASC' },
			},
		);
	}

	/**
	 * Get instructor statistics
	 */
	async getInstructorStatistics(): Promise<{
		total: number;
		active: number;
		verified: number;
		pending: number;
		rejected: number;
		featured: number;
		byCountry: Record<string, number>;
		byEducationLevel: Record<string, number>;
		byExpertiseArea: Record<string, number>;
		averageRating: number;
		totalRevenue: number;
		totalStudents: number;
		totalCourses: number;
	}> {
		const total = await this.count();

		const active = await this.count({
			status: InstructorStatusEnum.ACTIVE,
		} as FindOptionsWhere<InstructorProfileEntity>);

		const verified = await this.count({
			verificationStatus: InstructorVerificationStatusEnum.VERIFIED,
		} as FindOptionsWhere<InstructorProfileEntity>);

		const pending = await this.count({
			verificationStatus: InstructorVerificationStatusEnum.PENDING,
		} as FindOptionsWhere<InstructorProfileEntity>);

		const rejected = await this.count({
			verificationStatus: InstructorVerificationStatusEnum.REJECTED,
		} as FindOptionsWhere<InstructorProfileEntity>);

		const featured = await this.count({
			featured: true,
		} as FindOptionsWhere<InstructorProfileEntity>);

		// Distribution by country
		const countryStats = await this.instructorsRepository
			.createQueryBuilder('instructor')
			.leftJoin('instructor.country', 'country')
			.select('country.name', 'countryName')
			.addSelect('COUNT(*)', 'count')
			.where('country.name IS NOT NULL')
			.groupBy('country.name')
			.getRawMany();

		// Distribution by education level
		const educationStats = await this.instructorsRepository
			.createQueryBuilder('instructor')
			.select('instructor.educationLevel', 'educationLevel')
			.addSelect('COUNT(*)', 'count')
			.where('instructor.educationLevel IS NOT NULL')
			.groupBy('instructor.educationLevel')
			.getRawMany();

		// Distribution by expertise area (top 10)
		const expertiseStats = await this.instructorsRepository
			.createQueryBuilder('instructor')
			.select('instructor.expertiseArea', 'expertiseArea')
			.addSelect('COUNT(*)', 'count')
			.where('instructor.expertiseArea IS NOT NULL')
			.groupBy('instructor.expertiseArea')
			.orderBy('count', 'DESC')
			.limit(10)
			.getRawMany();

		// Aggregate statistics
		const aggregateStats = await this.instructorsRepository
			.createQueryBuilder('instructor')
			.select('AVG(instructor.averageCourseRating)', 'averageRating')
			.addSelect('SUM(instructor.revenue)', 'totalRevenue')
			.addSelect('SUM(instructor.totalStudents)', 'totalStudents')
			.addSelect('SUM(instructor.totalCourses)', 'totalCourses')
			.getRawOne();

		return {
			total,
			active,
			verified,
			pending,
			rejected,
			featured,
			byCountry: countryStats.reduce(
				(acc, row) => {
					acc[row.countryName] = parseInt(row.count);
					return acc;
				},
				{} as Record<string, number>,
			),
			byEducationLevel: educationStats.reduce(
				(acc, row) => {
					acc[row.educationLevel] = parseInt(row.count);
					return acc;
				},
				{} as Record<string, number>,
			),
			byExpertiseArea: expertiseStats.reduce(
				(acc, row) => {
					acc[row.expertiseArea] = parseInt(row.count);
					return acc;
				},
				{} as Record<string, number>,
			),
			averageRating: parseFloat(aggregateStats?.averageRating || '0'),
			totalRevenue: parseFloat(aggregateStats?.totalRevenue || '0'),
			totalStudents: parseInt(aggregateStats?.totalStudents || '0'),
			totalCourses: parseInt(aggregateStats?.totalCourses || '0'),
		};
	}

	/**
	 * Update instructor verification status
	 */
	async updateVerificationStatus(
		id: string,
		status: InstructorVerificationStatusEnum,
		reason?: string,
	): Promise<InstructorProfileEntity | null> {
		const updateData: Partial<InstructorProfileEntity> = {
			verificationStatus: status,
		};

		if (reason && status === InstructorVerificationStatusEnum.REJECTED) {
			updateData.suspensionReason = reason;
		}

		return await this.updateById(id, updateData);
	}

	/**
	 * Update instructor featured status
	 */
	async updateFeaturedStatus(
		id: string,
		featured: boolean,
	): Promise<InstructorProfileEntity | null> {
		return await this.updateById(id, { featured });
	}

	/**
	 * Increment instructor followers count
	 */
	async incrementFollowersCount(id: string): Promise<void> {
		await this.instructorsRepository.increment(
			{ id } as FindOptionsWhere<InstructorProfileEntity>,
			'followersCount',
			1,
		);
	}

	/**
	 * Decrement instructor followers count
	 */
	async decrementFollowersCount(id: string): Promise<void> {
		await this.instructorsRepository.decrement(
			{ id } as FindOptionsWhere<InstructorProfileEntity>,
			'followersCount',
			1,
		);
	}

	/**
	 * Get instructors by language
	 */
	async getInstructorsByLanguage(
		languageId: string,
		pagination?: PaginationOptions,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const queryBuilder = this.instructorsRepository
			.createQueryBuilder('instructor')
			.innerJoin('instructor.languages', 'language')
			.where('language.id = :languageId', { languageId })
			.orderBy('instructor.averageCourseRating', 'DESC');

		if (pagination?.page && pagination?.limit) {
			const offset = (pagination.page - 1) * pagination.limit;
			queryBuilder.skip(offset).take(pagination.limit);

			const [data, total] = await queryBuilder.getManyAndCount();

			return {
				data,
				total,
				page: pagination.page,
				limit: pagination.limit,
				totalPages: Math.ceil(total / pagination.limit),
			};
		}

		return await queryBuilder.getMany();
	}

	/**
	 * Get instructors with specific badge
	 */
	async getInstructorsWithBadge(badgeId: string): Promise<InstructorProfileEntity[]> {
		return await this.instructorsRepository
			.createQueryBuilder('instructor')
			.innerJoin('instructor.badges', 'badge')
			.where('badge.id = :badgeId', { badgeId })
			.orderBy('instructor.averageCourseRating', 'DESC')
			.getMany();
	}

	/**
	 * Get instructor earnings for a period
	 */
	async getInstructorEarnings(id: string, _startDate: Date, _endDate: Date): Promise<number> {
		// This would typically involve querying payment/payout records
		// For now, return the monthly earnings as a placeholder
		const instructor = await this.findById(id);
		return instructor?.monthlyEarnings || 0;
	}

	/**
	 * Find instructor with followers relation
	 */
	async findInstructorWithFollowers(
		id: string,
		manager?: EntityManager,
	): Promise<InstructorProfileEntity | null> {
		const repo = manager
			? manager.getRepository(InstructorProfileEntity)
			: this.instructorsRepository;
		return await repo.findOne({
			where: { id },
			relations: ['followers'],
		});
	}

	/**
	 * Check if a user is following an instructor
	 */
	async isUserFollowingInstructor(
		instructorId: string,
		userId: string,
		manager?: EntityManager,
	): Promise<boolean> {
		const instructor = await this.findInstructorWithFollowers(instructorId, manager);
		if (!instructor) return false;
		return instructor.followers?.some(follower => follower.id === userId) || false;
	}

	/**
	 * Add a follower to an instructor
	 */
	async addFollowerToInstructor(
		instructorId: string,
		userId: string,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager || this.instructorsRepository;
		await repo
			.createQueryBuilder()
			.relation(InstructorProfileEntity, 'followers')
			.of(instructorId)
			.add(userId);
	}

	/**
	 * Remove a follower from an instructor
	 */
	async removeFollowerFromInstructor(
		instructorId: string,
		userId: string,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager || this.instructorsRepository;
		await repo
			.createQueryBuilder()
			.relation(InstructorProfileEntity, 'followers')
			.of(instructorId)
			.remove(userId);
	}

	/**
	 * Find user by ID
	 */
	async findUserById(id: string, manager?: EntityManager): Promise<unknown | null> {
		const UserEntity = (await import('@entities/user.entity')).UserEntity;
		const repo = manager
			? manager.getRepository(UserEntity)
			: this.instructorsRepository.manager.getRepository(UserEntity);
		return await repo.findOne({ where: { id } });
	}

	/**
	 * Create and save an instructor profile.
	 * instructorCode is generated by a TypeORM subscriber on insert; other defaults come from entity column defaults.
	 */
	async createAndSaveInstructor(
		data: CreateInstructorRepositoryData,
	): Promise<InstructorProfileEntity> {
		const entity = this.instructorsRepository.create({
			user: { id: data.userId },
			firstName: data.firstName,
			lastName: data.lastName,
			profilePictureUrl: data.profilePictureUrl ?? null,
			expertiseArea: data.expertiseArea,
			specializations: data.specializations,
			countryId: data.countryId,
			educationLevel: data.educationLevel,
			certifications: data.certifications,
			experienceYear: data.experienceYear ?? 0,
			bio: data.bio ?? null,
			timezone: data.timezone ?? null,
			teachingStyle: data.teachingStyle ?? null,
			contentFormatPreferences: data.contentFormatPreferences ?? [],
			contactEmail: data.contactEmail ?? null,
			website: data.website ?? null,
			socialLinks: data.socialLinks ?? {},
			availabilityStatus: data.availabilityStatus,
			notes: data.notes ?? null,
			featured: data.featured,
		});
		return this.instructorsRepository.save(entity);
	}

	/**
	 * Return the subset of language IDs that exist in the database
	 */
	async getExistingLanguageIds(languageIds: string[]): Promise<string[]> {
		if (languageIds.length === 0) return [];
		const langRepo = this.instructorsRepository.manager.getRepository(SupportedLanguageEntity);
		const existing = await langRepo
			.createQueryBuilder('lang')
			.where('lang.id IN (:...languageIds)', { languageIds })
			.getMany();
		return existing.map(l => l.id);
	}

	/**
	 * Set instructor languages relation (replaces current languages with the given ids)
	 */
	async setInstructorLanguages(instructorId: string, languageIds: string[]): Promise<void> {
		const instructor = await this.instructorsRepository.findOne({
			where: { id: instructorId },
			relations: ['languages'],
		});
		const currentIds = instructor?.languages?.map(l => l.id) ?? [];
		await this.instructorsRepository
			.createQueryBuilder()
			.relation(InstructorProfileEntity, 'languages')
			.of(instructorId)
			.addAndRemove(languageIds, currentIds);
	}

	/**
	 * Update instructor scalar fields (excludes relations like languages)
	 */
	async updateInstructorFields(
		id: string,
		updates: Partial<Omit<InstructorProfileEntity, 'id' | 'user' | 'languages'>>,
	): Promise<void> {
		await this.instructorsRepository.update(id, updates as Record<string, unknown>);
	}

	/**
	 * Find instructor by id with relations (for update flow)
	 */
	async findByIdWithRelations(
		id: string,
		relations: string[],
	): Promise<InstructorProfileEntity | null> {
		return this.instructorsRepository.findOne({
			where: { id },
			relations,
		});
	}

	/**
	 * Maps camelCase field names to database column names (snake_case)
	 *
	 * @private
	 * @param {string} field - The camelCase field name from the API
	 * @returns {string} The corresponding database column name in snake_case
	 *
	 * @example
	 * ```typescript
	 * this.mapFieldToColumn('averageRating') // returns 'averageCourseRating'
	 * this.mapFieldToColumn('totalStudents') // returns 'totalStudents'
	 * this.mapFieldToColumn('createdAt') // returns 'createdAt'
	 * ```
	 */
	private mapFieldToColumn(field: string): string {
		// Mapping of API field names to actual entity property names
		const fieldMap: Record<string, string> = {
			// Rating fields
			averageRating: 'averageCourseRating',
			rating: 'averageCourseRating',

			// Student fields
			totalStudents: 'totalStudents',
			students: 'totalStudents',

			// Course fields
			totalCourses: 'totalCourses',
			courses: 'totalCourses',
			publishedCourses: 'publishedCourses',

			// Experience fields
			experienceYear: 'experienceYear',
			experience: 'experienceYear',

			// Dates
			createdAt: 'createdAt',
			updatedAt: 'updatedAt',
			lastLoginAt: 'lastLoginAt',

			// Name fields
			firstName: 'firstName',
			lastName: 'lastName',

			// Other fields
			revenue: 'revenue',
			monthlyEarnings: 'monthlyEarnings',
			responseRate: 'responseRate',
			featured: 'featured',
		};

		// Return mapped column name or original field if no mapping exists
		return fieldMap[field] || field;
	}

	async getInstructorPerformanceById(id: string): Promise<InstructorProfileEntity | null> {
		return await this.instructorsRepository
			.createQueryBuilder('instructor')
			.addSelect('instructor.followersCount')
			.where('instructor.id = :id', { id })
			.getOne();
	}
}
