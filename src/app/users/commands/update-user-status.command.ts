import { UserActivationStatusEnum } from '@enums/entities-enums';
import { AuthContext } from '@interfaces/auth';
import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class UpdateUserStatusCommand extends ApplicationCommand {
	readonly userId: string;
	readonly status: UserActivationStatusEnum;
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: CommandProps<UpdateUserStatusCommand> & {
			userId: string;
			status: UserActivationStatusEnum;
			lang?: string;
			authContext?: AuthContext;
		},
	) {
		super(props);
		this.userId = props.userId;
		this.status = props.status;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
