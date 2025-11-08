import { SchoolLevelEnum } from '@enums/entities-enums';

export class GetUsersBySchoolLevelQuery {
	constructor(
		public readonly schoolLevel: SchoolLevelEnum,
		public readonly lang?: string,
	) {}
}
