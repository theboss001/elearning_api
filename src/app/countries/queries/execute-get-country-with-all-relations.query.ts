import { ApplicationQuery } from '@common/commands';

export class GetCountryWithAllRelationsQuery extends ApplicationQuery {
	constructor(public readonly code: string) {
		super();
		}
}
