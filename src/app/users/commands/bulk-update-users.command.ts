import { UserActivationStatusEnum } from '@enums/entities-enums';
import { SubscriptionData } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';
import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class BulkUpdateUsersCommand extends ApplicationCommand {
	readonly userIds: string[];
	readonly updateData: {
		status?: UserActivationStatusEnum;
		subscription?: Partial<SubscriptionData>;
	};
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: BulkUpdateUsersCommand
	) {
		super(props);
		this.userIds = props.userIds;
		this.updateData = props.updateData;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
