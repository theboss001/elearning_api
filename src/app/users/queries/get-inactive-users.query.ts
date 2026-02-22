import { AuthContext } from '@interfaces/auth';

export class GetInactiveUsersQuery {
	constructor(
		public readonly daysSinceLastActive: number,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
