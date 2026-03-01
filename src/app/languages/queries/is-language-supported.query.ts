import { ApplicationQuery } from '@common/commands';

export class IsLanguageSupportedQuery extends ApplicationQuery {
	constructor(
		public readonly code: string,
		public readonly lang?: string,
	) {
		super();
		}
}
