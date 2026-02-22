import { Scope, State, FeatureType } from '@app-types/feature-toggle';

export class UpdateFeatureCommand {
	constructor(
		public readonly key: string,
		public readonly payload: Partial<{
			scope: Scope;
			state: State;
			type: FeatureType;
			enabled: boolean;
			description: string;
		}>,
		public readonly lang?: string,
	) {}
}
