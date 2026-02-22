import { IQuery } from '@nestjs/cqrs';

export class SearchInstructorsQuery implements IQuery {
	constructor(
		public readonly searchTerm: string,
		public readonly limit?: number,
		public readonly lang?: string,
	) {}
}
