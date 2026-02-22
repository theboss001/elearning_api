import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { AuthContext } from '@interfaces/auth';

export class GetUsersBySubscriptionStatusQuery {
	constructor(
		public readonly status: SubscriptionStatusEnum,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
