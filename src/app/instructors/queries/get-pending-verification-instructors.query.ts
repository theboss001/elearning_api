import { ApplicationQuery } from '@common/commands';
import { PaginationOptions } from '@interfaces/queries';

export class GetPendingVerificationInstructorsQuery extends ApplicationQuery {
	constructor(
		public readonly lang?: string,
		public readonly pagination?: PaginationOptions,
	) {
		super();
		}
}
