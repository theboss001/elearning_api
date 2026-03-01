import { ApplicationQuery } from '@common/commands';

export class GetInstructorStatisticsQuery extends ApplicationQuery {
	constructor(public readonly lang?: string) {
		super();
		}
}
