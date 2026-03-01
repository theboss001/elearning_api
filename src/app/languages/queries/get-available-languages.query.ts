import { ApplicationQuery } from '@common/commands';

export class GetAvailableLanguagesQuery extends ApplicationQuery {
	constructor(public readonly lang?: string) {
		super();
		}
}
