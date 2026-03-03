import { ActivityLogEntity } from '@entities/activity-log.entity';
import {
	TypeormRepository,
	PaginationOptions,
	PaginatedResult,
} from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';

export interface IActivityLogFilter {
	countryId?: string;
	countryName?: string;
	subject?: string;
	subjectId?: string;
	action?: ActivityActionEnum;
	actorId?: string;
	actorType?: ActorTypeEnum;
	search?: string;
	startDate?: Date;
	endDate?: Date;
}

export interface IActivityLogCreateData {
	subject: string;
	countryId: string;
	countryName: string;
	subjectId: string;
	action: ActivityActionEnum;
	actorId?: string;
	actorType: ActorTypeEnum;
	metadata?: Record<string, unknown>;
	device?: string;
	userAgent?: string;
}

@Injectable()
export class ActivityLogRepository
	extends TypeormRepository<ActivityLogEntity>
	implements IBaseRepository<ActivityLogEntity>
{
	constructor(
		@InjectRepository(ActivityLogEntity)
		private readonly activityLogRepository: Repository<ActivityLogEntity>,
	) {
		super(activityLogRepository);
	}

	/**
	 * Get all activities with optional filters and pagination
	 */
	async getAllActivities(
		filters?: IActivityLogFilter,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			const queryBuilder = this.createFilteredQuery(filters);

			if (pagination?.page && pagination?.limit) {
				const { page, limit, orderBy = 'timestamp', orderDirection = 'DESC' } = pagination;

				queryBuilder
					.orderBy(`activity_log.${orderBy}`, orderDirection)
					.skip((page - 1) * limit)
					.take(limit);

				const [data, total] = await queryBuilder.getManyAndCount();

				return {
					data,
					total,
					page,
					limit,
					totalPages: Math.ceil(total / limit),
				};
			}

			const { orderBy = 'timestamp', orderDirection = 'DESC' } = pagination || {};
			return await queryBuilder.orderBy(`activity_log.${orderBy}`, orderDirection).getMany();
		} catch (error) {
			this.logger.error(`Error getting all activities: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get activities for a specific subject
	 */
	async getActivitiesBySubject(
		subject: string,
		subjectId?: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			const filters: IActivityLogFilter = { subject };
			if (subjectId) {
				filters.subjectId = subjectId;
			}

			return await this.getAllActivities(filters, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by subject ${subject}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities for a specific country
	 */
	async getActivitiesByCountry(
		countryId: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ countryId }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by country ${countryId}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities by action type
	 */
	async getActivitiesByAction(
		action: ActivityActionEnum,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ action }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by action ${action}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities by actor type
	 */
	async getActivitiesByActorType(
		actorType: ActorTypeEnum,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ actorType }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by actor type ${actorType}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities by actor ID
	 */
	async getActivitiesByActor(
		actorId: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ actorId }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by actor ${actorId}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities by actor type and ID combination
	 */
	async getActivitiesByActorTypeAndId(
		actorType: ActorTypeEnum,
		actorId: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ actorType, actorId }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by actor type ${actorType} and ID ${actorId}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities within a date range
	 */
	async getActivitiesInDateRange(
		startDate: Date,
		endDate: Date,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ startDate, endDate }, pagination);
		} catch (error) {
			this.logger.error(`Error getting activities in date range: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Log an activity
	 */
	async logActivity(activityData: IActivityLogCreateData): Promise<ActivityLogEntity> {
		try {
			const activity = this.activityLogRepository.create({
				...activityData,
				timestamp: new Date(),
			});

			return await this.activityLogRepository.save(activity);
		} catch (error) {
			this.logger.error(`Error logging activity: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Bulk log activities
	 */
	async logBulkActivities(activitiesData: IActivityLogCreateData[]): Promise<ActivityLogEntity[]> {
		try {
			const activities = this.activityLogRepository.create(
				activitiesData.map(data => ({
					...data,
					timestamp: new Date(),
				})),
			);

			return await this.activityLogRepository.save(activities);
		} catch (error) {
			this.logger.error(`Error bulk logging activities: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get activity statistics by action
	 */
	async getActivityStatsByAction(
		startDate?: Date,
		endDate?: Date,
	): Promise<{ action: ActivityActionEnum; count: number }[]> {
		try {
			const queryBuilder = this.activityLogRepository
				.createQueryBuilder('activity_log')
				.select('activity_log.action', 'action')
				.addSelect('COUNT(*)', 'count')
				.groupBy('activity_log.action');

			if (startDate) {
				queryBuilder.andWhere('activity_log.timestamp >= :startDate', {
					startDate,
				});
			}

			if (endDate) {
				queryBuilder.andWhere('activity_log.timestamp <= :endDate', {
					endDate,
				});
			}

			const results = await queryBuilder.getRawMany();

			return results.map(result => ({
				action: result.action as ActivityActionEnum,
				count: parseInt(result.count, 10),
			}));
		} catch (error) {
			this.logger.error(`Error getting activity stats by action: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get activity statistics by subject
	 */
	async getActivityStatsBySubject(
		startDate?: Date,
		endDate?: Date,
	): Promise<{ subject: string; count: number }[]> {
		try {
			const queryBuilder = this.activityLogRepository
				.createQueryBuilder('activity_log')
				.select('activity_log.subject', 'subject')
				.addSelect('COUNT(*)', 'count')
				.groupBy('activity_log.subject');

			if (startDate) {
				queryBuilder.andWhere('activity_log.timestamp >= :startDate', {
					startDate,
				});
			}

			if (endDate) {
				queryBuilder.andWhere('activity_log.timestamp <= :endDate', {
					endDate,
				});
			}

			const results = await queryBuilder.getRawMany();

			return results.map(result => ({
				subject: result.subject,
				count: parseInt(result.count, 10),
			}));
		} catch (error) {
			this.logger.error(`Error getting activity stats by subject: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get activity statistics by country
	 */
	async getActivityStatsByCountry(
		startDate?: Date,
		endDate?: Date,
	): Promise<{ countryId: string; countryName: string; count: number }[]> {
		try {
			const queryBuilder = this.activityLogRepository
				.createQueryBuilder('activity_log')
				.select('activity_log.country_id', 'countryId')
				.addSelect('activity_log.country_name', 'countryName')
				.addSelect('COUNT(*)', 'count')
				.groupBy('activity_log.country_id')
				.addGroupBy('activity_log.country_name');

			if (startDate) {
				queryBuilder.andWhere('activity_log.timestamp >= :startDate', {
					startDate,
				});
			}

			if (endDate) {
				queryBuilder.andWhere('activity_log.timestamp <= :endDate', {
					endDate,
				});
			}

			const results = await queryBuilder.getRawMany();

			return results.map(result => ({
				countryId: result.countryId,
				countryName: result.countryName,
				count: parseInt(result.count, 10),
			}));
		} catch (error) {
			this.logger.error(`Error getting activity stats by country: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get activity statistics by actor type
	 */
	async getActivityStatsByActorType(
		startDate?: Date,
		endDate?: Date,
	): Promise<{ actorType: ActorTypeEnum; count: number }[]> {
		try {
			const queryBuilder = this.activityLogRepository
				.createQueryBuilder('activity_log')
				.select('activity_log.actor_type', 'actorType')
				.addSelect('COUNT(*)', 'count')
				.groupBy('activity_log.actor_type');

			if (startDate) {
				queryBuilder.andWhere('activity_log.timestamp >= :startDate', {
					startDate,
				});
			}

			if (endDate) {
				queryBuilder.andWhere('activity_log.timestamp <= :endDate', {
					endDate,
				});
			}

			const results = await queryBuilder.getRawMany();

			return results.map(result => ({
				actorType: result.actorType as ActorTypeEnum,
				count: parseInt(result.count, 10),
			}));
		} catch (error) {
			this.logger.error(
				`Error getting activity stats by actor type: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activity statistics by actor ID (most active actors)
	 */
	async getActivityStatsByActor(
		startDate?: Date,
		endDate?: Date,
		limit?: number,
	): Promise<{ actorId: string; actorType: ActorTypeEnum; count: number }[]> {
		try {
			const queryBuilder = this.activityLogRepository
				.createQueryBuilder('activity_log')
				.select('activity_log.actor_id', 'actorId')
				.addSelect('activity_log.actor_type', 'actorType')
				.addSelect('COUNT(*)', 'count')
				.where('activity_log.actor_id IS NOT NULL')
				.groupBy('activity_log.actor_id')
				.addGroupBy('activity_log.actor_type')
				.orderBy('count', 'DESC');

			if (startDate) {
				queryBuilder.andWhere('activity_log.timestamp >= :startDate', {
					startDate,
				});
			}

			if (endDate) {
				queryBuilder.andWhere('activity_log.timestamp <= :endDate', {
					endDate,
				});
			}

			if (limit) {
				queryBuilder.limit(limit);
			}

			const results = await queryBuilder.getRawMany();

			return results.map(result => ({
				actorId: result.actorId,
				actorType: result.actorType as ActorTypeEnum,
				count: parseInt(result.count, 10),
			}));
		} catch (error) {
			this.logger.error(`Error getting activity stats by actor: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get activities with country relation loaded
	 */
	async getActivitiesWithCountryRelation(
		filters?: IActivityLogFilter,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			const queryBuilder = this.createFilteredQuery(filters);
			queryBuilder.leftJoinAndSelect('activity_log.country', 'country');

			if (pagination?.page && pagination?.limit) {
				const { page, limit, orderBy = 'timestamp', orderDirection = 'DESC' } = pagination;

				queryBuilder
					.orderBy(`activity_log.${orderBy}`, orderDirection)
					.skip((page - 1) * limit)
					.take(limit);

				const [data, total] = await queryBuilder.getManyAndCount();

				return {
					data,
					total,
					page,
					limit,
					totalPages: Math.ceil(total / limit),
				};
			}

			const { orderBy = 'timestamp', orderDirection = 'DESC' } = pagination || {};
			return await queryBuilder.orderBy(`activity_log.${orderBy}`, orderDirection).getMany();
		} catch (error) {
			this.logger.error(
				`Error getting activities with country relation: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities by country name (case-insensitive search)
	 */
	async getActivitiesByCountryName(
		countryName: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ countryName }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by country name ${countryName}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get system activities (performed by system/automated processes)
	 */
	async getSystemActivities(
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ actorType: ActorTypeEnum.SYSTEM }, pagination);
		} catch (error) {
			this.logger.error(`Error getting system activities: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get user activities (excluding system activities)
	 */
	async getUserActivities(
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			const queryBuilder = this.createFilteredQuery();
			queryBuilder.andWhere('activity_log.actor_type != :systemType', {
				systemType: ActorTypeEnum.SYSTEM,
			});

			if (pagination?.page && pagination?.limit) {
				const { page, limit, orderBy = 'timestamp', orderDirection = 'DESC' } = pagination;

				queryBuilder
					.orderBy(`activity_log.${orderBy}`, orderDirection)
					.skip((page - 1) * limit)
					.take(limit);

				const [data, total] = await queryBuilder.getManyAndCount();

				return {
					data,
					total,
					page,
					limit,
					totalPages: Math.ceil(total / limit),
				};
			}

			const { orderBy = 'timestamp', orderDirection = 'DESC' } = pagination || {};
			return await queryBuilder.orderBy(`activity_log.${orderBy}`, orderDirection).getMany();
		} catch (error) {
			this.logger.error(`Error getting user activities: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Delete old activities (for cleanup/archiving)
	 */
	async deleteOldActivities(olderThanDays: number): Promise<number> {
		try {
			const cutoffDate = new Date();
			cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

			const result = await this.activityLogRepository
				.createQueryBuilder()
				.delete()
				.where('timestamp < :cutoffDate', { cutoffDate })
				.execute();

			return result.affected || 0;
		} catch (error) {
			this.logger.error(`Error deleting old activities: ${error.message}`, error.stack);
			throw error;
		}
	}

	/**
	 * Get audit trail for a specific subject and subject ID
	 */
	async getAuditTrail(
		subject: string,
		subjectId: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			return await this.getAllActivities({ subject, subjectId }, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting audit trail for ${subject}:${subjectId}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get activities by actor and action combination (useful for security monitoring)
	 */
	async getActivitiesByActorAndAction(
		actorType: ActorTypeEnum,
		action: ActivityActionEnum,
		actorId?: string,
		pagination?: PaginationOptions,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		try {
			const filters: IActivityLogFilter = { actorType, action };
			if (actorId) {
				filters.actorId = actorId;
			}
			return await this.getAllActivities(filters, pagination);
		} catch (error) {
			this.logger.error(
				`Error getting activities by actor ${actorType} and action ${action}: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Create a filtered query builder
	 */
	private createFilteredQuery(filters?: IActivityLogFilter): SelectQueryBuilder<ActivityLogEntity> {
		const queryBuilder = this.activityLogRepository.createQueryBuilder('activity_log');

		if (filters?.subject) {
			queryBuilder.andWhere('activity_log.subject = :subject', {
				subject: filters.subject,
			});
		}

		if (filters?.subjectId) {
			queryBuilder.andWhere('activity_log.subject_id = :subjectId', {
				subjectId: filters.subjectId,
			});
		}

		if (filters?.countryId) {
			queryBuilder.andWhere('activity_log.country_id = :countryId', {
				countryId: filters.countryId,
			});
		}

		if (filters?.countryName) {
			queryBuilder.andWhere('activity_log.country_name ILIKE :countryName', {
				countryName: `%${filters.countryName}%`,
			});
		}

		if (filters?.action) {
			queryBuilder.andWhere('activity_log.action = :action', {
				action: filters.action,
			});
		}

		if (filters?.actorId) {
			queryBuilder.andWhere('activity_log.actor_id = :actorId', {
				actorId: filters.actorId,
			});
		}

		if (filters?.actorType) {
			queryBuilder.andWhere('activity_log.actor_type = :actorType', {
				actorType: filters.actorType,
			});
		}

		if (filters?.startDate) {
			queryBuilder.andWhere('activity_log.timestamp >= :startDate', {
				startDate: filters.startDate,
			});
		}

		if (filters?.endDate) {
			queryBuilder.andWhere('activity_log.timestamp <= :endDate', {
				endDate: filters.endDate,
			});
		}

		if (filters?.search) {
			queryBuilder.andWhere(
				'(activity_log.subject ILIKE :search OR activity_log.country_name ILIKE :search OR CAST(activity_log.metadata AS TEXT) ILIKE :search)',
				{ search: `%${filters.search}%` },
			);
		}

		return queryBuilder;
	}
}
