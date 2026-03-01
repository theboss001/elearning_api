export class SendInstructorWelcomeEmailCommand {
	constructor(
		public readonly email: string,
		public readonly instructorName: string,
		public readonly lang?: string,
		public readonly dashboardUrl?: string,
	) {}
}
