import { UserActivationStatusEnum } from '@enums/entities-enums';
import { SubscriptionData } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';

export class BulkUpdateUsersCommand {
	constructor(
		public readonly userIds: string[],
		public readonly updateData: {
			status?: UserActivationStatusEnum;
			subscription?: Partial<SubscriptionData>;
		},
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
