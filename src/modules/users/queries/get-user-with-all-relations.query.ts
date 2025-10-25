export class GetUserWithAllRelationsQuery {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
	) {}
}
