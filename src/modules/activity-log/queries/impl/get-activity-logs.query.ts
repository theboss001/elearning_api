import { IQuery } from '@nestjs/cqrs';
import { IActivityLogFilter } from '@repositories/activity-log-repository';
import { PaginationOptions } from '@repositories/typeorm-repository';

export class GetActivityLogsQuery implements IQuery {
	constructor(
		public readonly filters?: IActivityLogFilter,
		public readonly pagination?: PaginationOptions,
	) {}
}
