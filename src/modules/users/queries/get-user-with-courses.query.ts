export class GetUserWithCoursesQuery {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
	) {}
}
