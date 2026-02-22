import { AuthContext } from '@interfaces/auth';

export class GetUserByEmailOrUserNameQuery {
	constructor(
		public readonly identifier: string,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
