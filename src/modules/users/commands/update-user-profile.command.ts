import { UserProfile } from '@repositories/user-repository/user-repository.interface';

export class UpdateUserProfileCommand {
	constructor(
		public readonly userId: string,
		public readonly profileData: Partial<UserProfile>,
		public readonly lang?: string,
	) {}
}
