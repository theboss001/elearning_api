import { AuthContext } from '@interfaces/auth';

export class GetUserReferralStatsQuery {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
