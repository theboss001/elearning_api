import { UpdateUserData } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';
import { ApplicationCommand } from '@common/commands';

export class UpdateUserCommand extends ApplicationCommand {
	readonly userId: string;
	readonly updateData: UpdateUserData;
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: UpdateUserCommand,
	) {
		super(props);
		this.userId = props.userId;
		this.updateData = props.updateData;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
