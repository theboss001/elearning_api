import { IQuery } from '@nestjs/cqrs';

export class GetInstructorPerformanceQuery implements IQuery {
	constructor(
		public readonly instructorId: string,
		public readonly lang?: string,
	) {}
}
