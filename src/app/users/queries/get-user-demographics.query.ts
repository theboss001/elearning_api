import { AuthContext } from '@interfaces/auth';

export class GetUserDemographicsQuery {
	constructor(
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
