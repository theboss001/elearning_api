import { UserActivationStatusEnum } from '@enums/entities-enums';

export class UpdateUserStatusCommand {
	constructor(
		public readonly userId: string,
		public readonly status: UserActivationStatusEnum,
		public readonly lang?: string,
	) {}
}
