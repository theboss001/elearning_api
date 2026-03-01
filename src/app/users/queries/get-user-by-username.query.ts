import { AuthContext } from '@interfaces/auth';

export class GetUserByUserNameQuery {
	constructor(
		public readonly userName: string,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
