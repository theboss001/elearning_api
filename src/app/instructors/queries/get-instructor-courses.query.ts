import { IQuery } from '@nestjs/cqrs';

export class GetInstructorCoursesQuery implements IQuery {
	constructor(
		public readonly instructorId: string,
		public readonly lang?: string,
	) {}
}
