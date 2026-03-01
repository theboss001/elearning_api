import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';
import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class LogUserActivityCommand extends ApplicationCommand {
	readonly subject: string;
	readonly subjectId: string;
	readonly action: ActivityActionEnum;
	readonly countryId: string;
	readonly countryName: string;
	readonly actorType: ActorTypeEnum;
	readonly actorId?: string;
	readonly metadata?: Record<string, unknown>;
	readonly device?: string;
	readonly userAgent?: string;

	constructor(
		props: CommandProps<LogUserActivityCommand> & {
			subject: string;
			subjectId: string;
			action: ActivityActionEnum;
			countryId: string;
			countryName: string;
			actorType: ActorTypeEnum;
			actorId?: string;
			metadata?: Record<string, unknown>;
			device?: string;
			userAgent?: string;
		},
	) {
		super(props);
		this.subject = props.subject;
		this.subjectId = props.subjectId;
		this.action = props.action;
		this.countryId = props.countryId;
		this.countryName = props.countryName;
		this.actorType = props.actorType;
		this.actorId = props.actorId;
		this.metadata = props.metadata;
		this.device = props.device;
		this.userAgent = props.userAgent;
	}
}
