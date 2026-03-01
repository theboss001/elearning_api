import { Scope, State, FeatureType } from '@app-types/feature-toggle';

export class GetFeaturesQuery {
	constructor(
		public readonly scope?: Scope,
		public readonly enabled?: boolean,
		public readonly state?: State,
		public readonly type?: FeatureType,
		public readonly lang?: string,
	) {}
}
