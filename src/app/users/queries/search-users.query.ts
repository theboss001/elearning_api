import { AuthContext } from '@interfaces/auth';

export class SearchUsersQuery {
	constructor(
		public readonly searchTerm: string,
		public readonly options?: {
			fields?: string[];
			limit?: number;
			offset?: number;
		},
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
