import { AuthContext } from '@interfaces/auth';

export class GetUserWithCoursesQuery {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
