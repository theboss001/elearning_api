export class GetTopPerformersQuery {
	constructor(
		public readonly limit?: number,
		public readonly lang?: string,
	) {}
}
