export class GetUserLearningProgressQuery {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
	) {}
}
