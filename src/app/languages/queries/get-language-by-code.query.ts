import { ApplicationQuery } from '@common/commands';

export class GetLanguageByCodeQuery extends ApplicationQuery {
	constructor(
		public readonly code: string,
		public readonly lang?: string,
	) {
		super();
		}
}
