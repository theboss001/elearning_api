import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { AuthContext } from '@interfaces/auth';
import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class UpdateUserSubscriptionCommand extends ApplicationCommand {
	readonly userId: string;
	readonly planId: string;
	readonly status: SubscriptionStatusEnum;
	readonly startDate?: Date;
	readonly endDate?: Date;
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: CommandProps<UpdateUserSubscriptionCommand> & {
			userId: string;
			planId: string;
			status: SubscriptionStatusEnum;
			startDate?: Date;
			endDate?: Date;
			lang?: string;
			authContext?: AuthContext;
		},
	) {
		super(props);
		this.userId = props.userId;
		this.planId = props.planId;
		this.status = props.status;
		this.startDate = props.startDate;
		this.endDate = props.endDate;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
