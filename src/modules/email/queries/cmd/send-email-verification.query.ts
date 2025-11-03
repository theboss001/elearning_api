import { Query } from '@nestjs/cqrs';

export class SendEmailVerificationQuery extends Query<Record<string, any> | void> {
	constructor(
		public readonly email: string,
		public readonly userId: string,
		public readonly lang?: string,
	) {
		super();
	}
}
