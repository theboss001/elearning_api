import { AuthContext } from '@interfaces/auth';

export class GetUserRetentionStatsQuery {
	constructor(
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
