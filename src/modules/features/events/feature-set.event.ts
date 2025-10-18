import { Scope, State } from '@app-types/feature-toggle';

export class FeatureSetEvent {
	constructor(
		public readonly key: string,
		public readonly scope: Scope,
		public readonly state: State,
		public readonly enabled: boolean,
		public readonly description?: string,
	) {}
}
