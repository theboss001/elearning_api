import { ApplicationQuery } from '@common/commands';

export class GetTaxesByCountryQuery extends ApplicationQuery {
	constructor(public readonly countryCode: string) {
		super();
		}
}
