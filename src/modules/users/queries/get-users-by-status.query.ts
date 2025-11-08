import { UserActivationStatusEnum } from '@enums/entities-enums';

export class GetUsersByStatusQuery {
	constructor(
		public readonly status: UserActivationStatusEnum,
		public readonly lang?: string,
	) {}
}
