import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class VerifyUserEmailCommand extends ApplicationCommand {
	readonly userId: string;
	readonly lang?: string;

	constructor(
		props: CommandProps<VerifyUserEmailCommand> & {
			userId: string;
			lang?: string;
		},
	) {
		super(props);
		this.userId = props.userId;
		this.lang = props.lang;
	}
}
