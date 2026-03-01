import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class FollowInstructorCommand extends ApplicationCommand {
	readonly instructorId: string;
	readonly userId: string;
	readonly lang?: string;

	constructor(
		props: CommandProps<FollowInstructorCommand> & {
			instructorId: string;
			userId: string;
			lang?: string;
		},
	) {
		super(props);
		this.instructorId = props.instructorId;
		this.userId = props.userId;
		this.lang = props.lang;
	}
}
