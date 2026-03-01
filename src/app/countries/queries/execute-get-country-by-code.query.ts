import { ApplicationQuery } from '@common/commands';

export class GetCountryByCodeQuery extends ApplicationQuery {
	constructor(public readonly code: string) {
		super();
		}
}
