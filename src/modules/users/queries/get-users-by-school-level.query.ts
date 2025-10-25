import { SchoolLevelEnum } from '@enums/entites-enums';

export class GetUsersBySchoolLevelQuery {
	constructor(
		public readonly schoolLevel: SchoolLevelEnum,
		public readonly lang?: string,
	) {}
}
