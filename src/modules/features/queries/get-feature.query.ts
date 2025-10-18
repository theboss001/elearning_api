export class GetFeatureQuery {
	constructor(
		public readonly key: string,
		public readonly lang?: string,
	) {}
}
