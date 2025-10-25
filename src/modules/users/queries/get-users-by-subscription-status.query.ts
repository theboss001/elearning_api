import { SubscriptionStatusEnum } from '@enums/entites-enums';

export class GetUsersBySubscriptionStatusQuery {
	constructor(
		public readonly status: SubscriptionStatusEnum,
		public readonly lang?: string,
	) {}
}
