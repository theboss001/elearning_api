import { SchoolLevelEnum } from '@enums/entities-enums';
import { AuthContext } from '@interfaces/auth';

export class GetUsersBySchoolLevelQuery {
	constructor(
		public readonly schoolLevel: SchoolLevelEnum,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
