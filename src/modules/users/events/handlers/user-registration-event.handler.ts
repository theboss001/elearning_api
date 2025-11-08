import { EventsHandler, IEventHandler, CommandBus } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { UserRegistrationEvent } from '../cmd/user-registration.event';
import { SendEmailVerificationCommand } from '@modules/email';

@EventsHandler(UserRegistrationEvent)
export class UserRegistrationEventHandler implements IEventHandler<UserRegistrationEvent> {
	private readonly logger = new Logger(UserRegistrationEventHandler.name);
	constructor(private readonly commandBus: CommandBus) {}

	handle(event: UserRegistrationEvent): void {
		const { user, lang } = event;
		this.logger.log(`Executing UserRegistrationEventHandler for userId: ${user.id}`);
		this.commandBus.execute(new SendEmailVerificationCommand(user.email, user.id, lang));
	}
}
