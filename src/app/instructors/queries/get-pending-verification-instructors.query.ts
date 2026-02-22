import { IQuery } from '@nestjs/cqrs';
import { PaginationOptions } from '@interfaces/queries';

export class GetPendingVerificationInstructorsQuery implements IQuery {
	constructor(
		public readonly lang?: string,
		public readonly pagination?: PaginationOptions,
	) {}
}
