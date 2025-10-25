export class GetInactiveUsersQuery {
	constructor(
		public readonly daysSinceLastActive: number,
		public readonly lang?: string,
	) {}
}
