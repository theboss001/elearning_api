import { ApplicationQuery } from '@common/commands';

export class GetInstructorsByBadgeQuery extends ApplicationQuery {
	constructor(
		public readonly badgeId: string,
		public readonly lang?: string,
	) {
		super();
		}
}
