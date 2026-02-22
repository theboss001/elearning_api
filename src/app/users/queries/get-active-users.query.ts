import { AuthContext } from '@interfaces/auth';

export class GetActiveUsersQuery {
	constructor(
		public readonly days?: number,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
