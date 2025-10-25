export class GetLeaderboardQuery {
	constructor(
		public readonly limit?: number,
		public readonly lang?: string,
	) {}
}
