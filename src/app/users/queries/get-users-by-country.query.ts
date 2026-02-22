import { AuthContext } from '@interfaces/auth';

export class GetUsersByCountryQuery {
	constructor(
		public readonly countryId: string,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
