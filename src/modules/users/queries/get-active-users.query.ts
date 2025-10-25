export class GetActiveUsersQuery {
	constructor(
		public readonly days?: number,
		public readonly lang?: string,
	) {}
}
