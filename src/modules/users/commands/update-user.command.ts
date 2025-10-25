import { UpdateUserData } from '@repositories/user-repository/user-repository.interface';

export class UpdateUserCommand {
	constructor(
		public readonly userId: string,
		public readonly updateData: UpdateUserData,
		public readonly lang?: string,
	) {}
}
