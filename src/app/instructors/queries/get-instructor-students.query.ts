import { IQuery } from '@nestjs/cqrs';

export class GetInstructorStudentsQuery implements IQuery {
	constructor(
		public readonly instructorId: string,
		public readonly lang?: string,
	) {}
}
