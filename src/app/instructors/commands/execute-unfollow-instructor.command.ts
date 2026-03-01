import { ApplicationCommand } from '@common/commands/application-command';

export class UnfollowInstructorCommand extends ApplicationCommand {
	readonly instructorId: string;
	readonly userId: string;
	readonly lang?: string;

	constructor(
		props: UnfollowInstructorCommand,
	) {
		super(props);
		this.instructorId = props.instructorId;
		this.userId = props.userId;
		this.lang = props.lang;
	}
}
