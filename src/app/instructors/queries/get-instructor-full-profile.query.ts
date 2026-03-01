import { ApplicationQuery } from '@common/commands';

export class GetInstructorFullProfileQuery extends ApplicationQuery {
	constructor(
		public readonly instructorCode: string,
		public readonly lang?: string,
	) {
		super();
		}
}
