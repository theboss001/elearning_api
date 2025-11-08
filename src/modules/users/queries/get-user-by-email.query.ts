import { AuthContext } from '@interfaces/auth';

export class GetUserByEmailQuery {
	constructor(
		public readonly email: string,
		public readonly includePassword?: boolean,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
