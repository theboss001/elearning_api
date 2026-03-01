import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { GetActivityLogsQuery } from '../impl/get-activity-logs.query';
import { ActivityLogRepository } from '@repositories/activity-log-repository';
import { ActivityLogEntity } from '@entities/activity-log.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetActivityLogsQuery)
export class GetActivityLogsHandler
	implements
		IQueryHandler<
			GetActivityLogsQuery,
			ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>
		>
{
	private readonly logger = new Logger(GetActivityLogsHandler.name);

	constructor(private readonly activityLogRepository: ActivityLogRepository) {}

	async execute(
		query: GetActivityLogsQuery,
	): Promise<ActivityLogEntity[] | PaginatedResult<ActivityLogEntity>> {
		const { filters, pagination } = query;

		try {
			this.logger.log('Fetching activity logs with filters and pagination');
			return await this.activityLogRepository.getAllActivities(filters, pagination);
		} catch (error: any) {
			this.logger.error('Failed to fetch activity logs', error.stack);
			throw error;
		}
	}
}
