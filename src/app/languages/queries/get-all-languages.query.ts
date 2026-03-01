import { ApplicationQuery } from '@common/commands';

export class GetAllLanguagesQuery extends ApplicationQuery {
	constructor(public readonly lang?: string) {
		super();
		}
}
