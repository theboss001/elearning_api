import { IQuery } from '@nestjs/cqrs';

export class GetInstructorFullProfileQuery implements IQuery {
	constructor(
		public readonly instructorCode: string,
		public readonly lang?: string,
	) {}
}
