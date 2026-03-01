import { ApplicationQuery } from '@common/commands';
import { IActivityLogFilter } from '@repositories/activity-log-repository';
import { PaginationOptions } from '@repositories/typeorm-repository';

export class GetActivityLogsQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: IActivityLogFilter,
		public readonly pagination?: PaginationOptions,
	) {
		super();
		}
}
