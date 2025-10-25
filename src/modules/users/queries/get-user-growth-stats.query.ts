export class GetUserGrowthStatsQuery {
	constructor(
		public readonly startDate: Date,
		public readonly endDate: Date,
		public readonly lang?: string,
	) {}
}
