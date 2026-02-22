import { UserActivationStatusEnum } from '@enums/entities-enums';
import { AuthContext } from '@interfaces/auth';

export class GetUsersByStatusQuery {
	constructor(
		public readonly status: UserActivationStatusEnum,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
