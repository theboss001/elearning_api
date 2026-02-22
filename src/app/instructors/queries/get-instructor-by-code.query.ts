import { IQuery } from '@nestjs/cqrs';

export class GetInstructorByCodeQuery implements IQuery {
	constructor(
		public readonly instructorCode: string,
		public readonly lang?: string,
	) {}
}
