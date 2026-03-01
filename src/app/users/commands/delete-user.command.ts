import { ApplicationCommand } from '@common/commands';
import { AuthContext } from '@interfaces/auth';


export class DeleteUserCommand extends ApplicationCommand {
	readonly userId: string;
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: DeleteUserCommand,
	) {
		super(props);
		this.userId = props.userId;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
