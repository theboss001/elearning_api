import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { InstructorProfileCreationFailedEvent } from '../cmd/instructor-profile-creation-failed.event';
import { Logger } from '@nestjs/common';

@EventsHandler(InstructorProfileCreationFailedEvent)
export class InstructorProfileCreationFailedEventHandler implements IEventHandler<InstructorProfileCreationFailedEvent> {
	private readonly logger = new Logger(InstructorProfileCreationFailedEventHandler.name);

	handle(event: InstructorProfileCreationFailedEvent): void {
		this.logger.error(
			`Instructor profile creation failed for user ${event.userId}: ${event.reason}`,
		);
	}
}
