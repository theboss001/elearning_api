export class InstructorProfileCreationFailedEvent {
	constructor(
		public readonly userId: string,
		public readonly reason: string,
		public readonly lang?: string,
		public readonly context?: Record<string, unknown>,
	) {}
}
