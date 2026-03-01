import { ApplicationQuery } from '@common/commands';

export class GetInstructorsByExpertiseQuery extends ApplicationQuery {
	constructor(
		public readonly expertiseArea: string,
		public readonly lang?: string,
	) {
		super();
		}
}
