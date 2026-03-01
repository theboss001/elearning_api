import { ApplicationQuery } from '@common/commands';

export class GetInstructorByCodeQuery extends ApplicationQuery {
	constructor(
		public readonly instructorCode: string,
		public readonly lang?: string,
	) {
		super();
		}
}
