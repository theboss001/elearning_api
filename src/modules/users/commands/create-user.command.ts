import { CreateUserData } from '@repositories/user-repository/user-repository.interface';

export class CreateUserCommand {
	constructor(
		public readonly userData: CreateUserData,
		public readonly lang?: string,
	) {}
}
