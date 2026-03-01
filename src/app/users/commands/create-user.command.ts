import { CreateUserData } from '@repositories/user-repository/user-repository.interface';
import { ApplicationCommand } from '@common/commands/application-command';

export interface CreateUserCommandOptions {
	sendRegistrationEvent?: boolean;
}

export class CreateUserCommand extends ApplicationCommand {
	readonly userData: CreateUserData;
	readonly lang?: string;
	readonly options?: CreateUserCommandOptions;

	constructor(props: CreateUserCommand) {
		super(props);
		this.userData = props.userData;
		this.lang = props.lang;
		this.options = props.options;
	}
}
