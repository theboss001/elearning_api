import { IQuery } from '@nestjs/cqrs';

export class GetInstructorFollowersQuery implements IQuery {
	constructor(
		public readonly instructorId: string,
		public readonly lang?: string,
	) {}
}
