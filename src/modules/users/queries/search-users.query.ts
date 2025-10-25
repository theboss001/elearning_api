export class SearchUsersQuery {
	constructor(
		public readonly searchTerm: string,
		public readonly options?: {
			fields?: string[];
			limit?: number;
			offset?: number;
		},
		public readonly lang?: string,
	) {}
}
