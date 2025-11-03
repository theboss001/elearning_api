import { UserLogInEvent } from '..';
import { CommandBus, EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(UserLogInEvent)
export class UserLogInEventHandler implements IEventHandler<UserLogInEvent> {
	constructor(private readonly commandBus: CommandBus) {}

	async handle(event: UserLogInEvent): Promise<void> {}
}
