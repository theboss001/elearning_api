import { IQuery } from '@nestjs/cqrs';

export class GetInstructorByIdQuery implements IQuery {
	constructor(
		public readonly id: string,
		public readonly lang?: string,
	) {}
}
