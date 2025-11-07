import { Command } from '@nestjs/cqrs';

export class SendEmailVerificationCommand extends Command<Record<string, any> | void> {
	constructor(
		public readonly email: string,
		public readonly userId: string,
		public readonly lang?: string,
	) {
		super();
	}
}
