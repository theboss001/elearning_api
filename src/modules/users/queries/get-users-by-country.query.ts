export class GetUsersByCountryQuery {
	constructor(
		public readonly countryId: string,
		public readonly lang?: string,
	) {}
}
