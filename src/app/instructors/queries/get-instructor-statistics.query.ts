import { IQuery } from '@nestjs/cqrs';

export class GetInstructorStatisticsQuery implements IQuery {
	constructor(public readonly lang?: string) {}
}
