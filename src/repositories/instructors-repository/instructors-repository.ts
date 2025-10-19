import { Repository, FindOptionsWhere } from 'typeorm';
import { InstructorEntity } from '@entities/instructor.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeormRepository, PaginationOptions, PaginatedResult } from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';
import { InstructorFilters } from '@interfaces/queries';
import { InstructorVerificationStatusEnum } from '@enums/entites-enums';

@Injectable()
export class InstructorsRepository extends TypeormRepository<InstructorEntity> implements IBaseRepository<InstructorEntity> {
	constructor(
		@InjectRepository(InstructorEntity)
		private readonly instructorsRepository: Repository<InstructorEntity>,
	) {
		super(instructorsRepository);
	}

	/**
	 * Get all instructors with optional filtering and pagination
	 */
	async getAllInstructors(
		filters?: InstructorFilters,
		pagination?: PaginationOptions,
	): Promise<InstructorEntity[] | PaginatedResult<InstructorEntity>> {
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

		// Apply ordering
		queryBuilder.orderBy('instructor.createdAt', 'DESC');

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
	async getInstructorByCode(instructorCode: string): Promise<InstructorEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { instructorCode } as FindOptionsWhere<InstructorEntity>,
			relations: ['country', 'languages', 'badges', 'courses'],
		});
	}

	/**
	 * Get instructors by country
	 */
	async getInstructorsByCountry(
		countryId: string,
		pagination?: PaginationOptions,
	): Promise<InstructorEntity[] | PaginatedResult<InstructorEntity>> {
		const queryBuilder = this.instructorsRepository
			.createQueryBuilder('instructor')
			.where('instructor.countryId = :countryId', { countryId })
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
	async getInstructorsByExpertise(expertiseArea: string): Promise<InstructorEntity[]> {
		return await this.findBy({ expertiseArea } as FindOptionsWhere<InstructorEntity>, {
			relations: ['country', 'badges'],
			order: { averageCourseRating: 'DESC' },
		});
	}

	/**
	 * Get featured instructors
	 */
	async getFeaturedInstructors(limit?: number): Promise<InstructorEntity[]> {
		const queryBuilder = this.instructorsRepository
			.createQueryBuilder('instructor')
			.where('instructor.featured = :featured', { featured: true })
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
	async getTopRatedInstructors(limit: number = 10): Promise<InstructorEntity[]> {
		return await this.instructorsRepository
			.createQueryBuilder('instructor')
			.where('instructor.verificationStatus = :verified', {
				verified: InstructorVerificationStatusEnum.VERIFIED,
			})
			.andWhere('instructor.averageCourseRating IS NOT NULL')
			.andWhere('instructor.totalReviews >= :minReviews', { minReviews: 5 })
			.orderBy('instructor.averageCourseRating', 'DESC')
			.addOrderBy('instructor.totalReviews', 'DESC')
			.limit(limit)
			.getMany();
	}

	/**
	 * Get instructor with full profile (all relations) by instructor code
	 */
	async getInstructorFullProfile(instructorCode: string): Promise<InstructorEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { instructorCode } as FindOptionsWhere<InstructorEntity>,
			relations: ['country', 'languages', 'badges', 'courses', 'quizzes', 'students', 'followers', 'user'],
		});
	}

	/**
	 * Get instructor with courses
	 */
	async getInstructorWithCourses(id: string): Promise<InstructorEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { id } as FindOptionsWhere<InstructorEntity>,
			relations: ['courses', 'country'],
		});
	}

	/**
	 * Get instructor with students
	 */
	async getInstructorWithStudents(id: string): Promise<InstructorEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { id } as FindOptionsWhere<InstructorEntity>,
			relations: ['students', 'country'],
		});
	}

	/**
	 * Get instructor with followers
	 */
	async getInstructorWithFollowers(id: string): Promise<InstructorEntity | null> {
		return await this.instructorsRepository.findOne({
			where: { id } as FindOptionsWhere<InstructorEntity>,
			relations: ['followers', 'country'],
		});
	}

	/**
	 * Search instructors by name or expertise
	 */
	async searchInstructors(searchTerm: string, limit: number = 10): Promise<InstructorEntity[]> {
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
	async getPendingVerificationInstructors(): Promise<InstructorEntity[]> {
		return await this.findBy(
			{
				verificationStatus: InstructorVerificationStatusEnum.PENDING,
			} as FindOptionsWhere<InstructorEntity>,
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

		const verified = await this.count({
			verificationStatus: InstructorVerificationStatusEnum.VERIFIED,
		} as FindOptionsWhere<InstructorEntity>);

		const pending = await this.count({
			verificationStatus: InstructorVerificationStatusEnum.PENDING,
		} as FindOptionsWhere<InstructorEntity>);

		const rejected = await this.count({
			verificationStatus: InstructorVerificationStatusEnum.REJECTED,
		} as FindOptionsWhere<InstructorEntity>);

		const featured = await this.count({
			featured: true,
		} as FindOptionsWhere<InstructorEntity>);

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
	async updateVerificationStatus(id: string, status: InstructorVerificationStatusEnum, reason?: string): Promise<InstructorEntity | null> {
		const updateData: Partial<InstructorEntity> = {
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
	async updateFeaturedStatus(id: string, featured: boolean): Promise<InstructorEntity | null> {
		return await this.updateById(id, { featured });
	}

	/**
	 * Increment instructor followers count
	 */
	async incrementFollowersCount(id: string): Promise<void> {
		await this.instructorsRepository.increment({ id } as FindOptionsWhere<InstructorEntity>, 'followersCount', 1);
	}

	/**
	 * Decrement instructor followers count
	 */
	async decrementFollowersCount(id: string): Promise<void> {
		await this.instructorsRepository.decrement({ id } as FindOptionsWhere<InstructorEntity>, 'followersCount', 1);
	}

	/**
	 * Get instructors by language
	 */
	async getInstructorsByLanguage(
		languageId: string,
		pagination?: PaginationOptions,
	): Promise<InstructorEntity[] | PaginatedResult<InstructorEntity>> {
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
	async getInstructorsWithBadge(badgeId: string): Promise<InstructorEntity[]> {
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
}
