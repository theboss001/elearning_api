import { UserActivationStatusEnum } from '@enums/entites-enums';

export class UpdateUserStatusCommand {
	constructor(
		public readonly userId: string,
		public readonly status: UserActivationStatusEnum,
		public readonly lang?: string,
	) {}
}
