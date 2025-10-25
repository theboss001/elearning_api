import { UserActivationStatusEnum } from '@enums/entites-enums';

export class GetUsersByStatusQuery {
	constructor(
		public readonly status: UserActivationStatusEnum,
		public readonly lang?: string,
	) {}
}
