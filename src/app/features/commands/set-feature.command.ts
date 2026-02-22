import { Scope, State } from '@app-types/feature-toggle';

export class SetFeatureCommand {
	constructor(
		public readonly key: string,
		public readonly scope: Scope,
		public readonly state: State,
		public readonly enabled: boolean,
		public readonly description?: string,
		public readonly lang?: string,
	) {}
}
