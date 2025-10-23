import { IQuery } from '@nestjs/cqrs';

export class GetInstructorsByExpertiseQuery implements IQuery {
	constructor(
		public readonly expertiseArea: string,
		public readonly lang?: string,
	) {}
}
