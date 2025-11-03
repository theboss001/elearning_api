import { SubscriptionStatusEnum } from '@enums/entities-enums';

export class UpdateUserSubscriptionCommand {
	constructor(
		public readonly userId: string,
		public readonly planId: string,
		public readonly status: SubscriptionStatusEnum,
		public readonly startDate?: Date,
		public readonly endDate?: Date,
		public readonly lang?: string,
	) {}
}
