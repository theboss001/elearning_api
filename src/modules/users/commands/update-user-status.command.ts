import { UserActivationStatusEnum } from '@enums/entities-enums';
import { AuthContext } from '@interfaces/auth';

export class UpdateUserStatusCommand {
	constructor(
		public readonly userId: string,
		public readonly status: UserActivationStatusEnum,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
