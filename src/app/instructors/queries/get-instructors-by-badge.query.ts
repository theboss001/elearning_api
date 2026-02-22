import { IQuery } from '@nestjs/cqrs';

export class GetInstructorsByBadgeQuery implements IQuery {
	constructor(
		public readonly badgeId: string,
		public readonly lang?: string,
	) {}
}
