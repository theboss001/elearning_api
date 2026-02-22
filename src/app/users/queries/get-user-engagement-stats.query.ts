import { AuthContext } from '@interfaces/auth';

export class GetUserEngagementStatsQuery {
	constructor(
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
