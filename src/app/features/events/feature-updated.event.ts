import { Scope, State, FeatureType } from '@app-types/feature-toggle';

export class FeatureUpdatedEvent {
	constructor(
		public readonly key: string,
		public readonly changes: Partial<{
			scope: Scope;
			state: State;
			type: FeatureType;
			enabled: boolean;
			description: string;
		}>,
	) {}
}
