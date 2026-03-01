import { ApplicationQuery } from '@common/commands';

export class GetInstructorFollowersQuery extends ApplicationQuery {
	constructor(
		public readonly instructorId: string,
		public readonly lang?: string,
	) {
		super();
		}
}
