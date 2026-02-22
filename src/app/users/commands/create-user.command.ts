import { CreateUserData } from '@repositories/user-repository/user-repository.interface';

export interface CreateUserCommandOptions {
	sendRegistrationEvent?: boolean;
}

export class CreateUserCommand {
	constructor(
		public readonly userData: CreateUserData,
		public readonly lang?: string,
		public readonly options?: CreateUserCommandOptions,
	) {}
}
