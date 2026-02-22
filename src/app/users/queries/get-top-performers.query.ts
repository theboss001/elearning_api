import { AuthContext } from '@interfaces/auth';

export class GetTopPerformersQuery {
	constructor(
		public readonly limit?: number,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
