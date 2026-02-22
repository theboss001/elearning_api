import { UpdateUserData } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';

export class UpdateUserCommand {
	constructor(
		public readonly userId: string,
		public readonly updateData: UpdateUserData,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
