import { Command } from '@nestjs/cqrs';

export class SendEmailVerificationCommand extends Command<void> {
	constructor(
		public readonly email: string,
		public readonly userId: string,
		public readonly lang?: string,
	) {
		super();
	}
}
