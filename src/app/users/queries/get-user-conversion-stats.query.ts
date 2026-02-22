import { AuthContext } from '@interfaces/auth';

export class GetUserConversionStatsQuery {
	constructor(
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
