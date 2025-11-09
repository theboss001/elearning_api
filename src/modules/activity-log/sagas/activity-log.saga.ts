import { Injectable, Logger } from '@nestjs/common';
import { Saga } from '@nestjs/cqrs';
import { filter, map, Observable } from 'rxjs';
import { LogUserActivityCommand } from '../commands/impl/log-user-activity.command';
import { ActivityLogEventRegistry } from '../event-mappers';

@Injectable()
export class ActivityLogSaga {
	private readonly logger = new Logger(ActivityLogSaga.name);

	constructor(private readonly eventRegistry: ActivityLogEventRegistry) {
		if (!this.eventRegistry.hasMappers()) {
			this.logger.warn('No activity log event mappers registered.');
		}
	}

	@Saga()
	activityLogSaga = (event$: Observable<unknown>): Observable<LogUserActivityCommand> => {
		return event$.pipe(
			map(event => ({
				command: this.eventRegistry.createCommand(event),
				sourceEvent: event,
			})),
			filter(({ command }) => Boolean(command)),
			map(({ command, sourceEvent }) => {
				const ctor = (sourceEvent as { constructor?: { name?: string } })?.constructor;
				this.logger.debug(
					`Created activity log command from event ${ctor?.name ?? 'UnknownEvent'}`,
				);
				return command as LogUserActivityCommand;
			}),
		);
	};
}
