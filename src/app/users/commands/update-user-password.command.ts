import { ApplicationCommand } from '@common/commands';

export class UpdateUserPasswordCommand extends ApplicationCommand {
	readonly userId: string;
	readonly newPassword: string;
	readonly lang?: string;

	constructor(
		props: UpdateUserPasswordCommand,
	) {
		super(props);
		this.userId = props.userId;
		this.newPassword = props.newPassword;
		this.lang = props.lang;
	}
}
