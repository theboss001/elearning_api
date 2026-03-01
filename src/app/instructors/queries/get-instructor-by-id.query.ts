import { ApplicationQuery } from '@common/commands';


export class GetInstructorByIdQuery extends ApplicationQuery {
	constructor(
		public readonly id: string,
		public readonly lang?: string,
	) {
		super();
	}
}
