import { ApplicationQuery } from '@common/commands';

export class GetCurrentLanguageQuery extends ApplicationQuery {
	constructor(public readonly lang?: string) {
		super();
		}
}
