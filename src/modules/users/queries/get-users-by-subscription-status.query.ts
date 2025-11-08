import { SubscriptionStatusEnum } from '@enums/entities-enums';

export class GetUsersBySubscriptionStatusQuery {
	constructor(
		public readonly status: SubscriptionStatusEnum,
		public readonly lang?: string,
	) {}
}
