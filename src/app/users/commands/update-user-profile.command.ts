import { UserProfile } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';

export class UpdateUserProfileCommand {
	constructor(
		public readonly userId: string,
		public readonly profileData: Partial<UserProfile>,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
