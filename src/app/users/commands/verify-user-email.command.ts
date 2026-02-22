import { Command } from '@nestjs/cqrs';

export class VerifyUserEmailCommand extends Command<{
	responseMessage: string;
	statusCode: number;
	userId: string;
}> {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
	) {
		super();
	}
}
