import { Inject, Injectable, Optional, Type } from '@nestjs/common';
import { LogUserActivityCommand } from '../commands/impl/log-user-activity.command';
import { ActivityLogEventMapper, ActivityLogEventPayload } from './activity-log-event.types';
import { ACTIVITY_LOG_EVENT_MAPPERS } from './activity-log-event.constants';

@Injectable()
export class ActivityLogEventRegistry {
	private readonly mappers = new Map<Type<unknown>, ActivityLogEventMapper<unknown>>();

	constructor(
		@Optional()
		@Inject(ACTIVITY_LOG_EVENT_MAPPERS)
		mappers: ActivityLogEventMapper<unknown>[] = [],
	) {
		mappers.forEach(mapper => this.register(mapper));
	}

	register<TEvent>(mapper: ActivityLogEventMapper<TEvent>): void {
		this.mappers.set(mapper.eventType, mapper as ActivityLogEventMapper<unknown>);
	}

	createCommand(event: unknown): LogUserActivityCommand | undefined {
		const payload = this.toPayload(event);

		if (!payload) {
			return undefined;
		}

		return new LogUserActivityCommand({
			subject: payload.subject,
			subjectId: payload.subjectId,
			action: payload.action,
			countryId: payload.countryId,
			countryName: payload.countryName,
			actorType: payload.actorType,
			actorId: payload.actorId,
			metadata: payload.metadata,
			device: payload.device,
			userAgent: payload.userAgent,
		});
	}

	toPayload(event: unknown): ActivityLogEventPayload | undefined {
		if (!event) {
			return undefined;
		}

		const eventType = (event as { constructor: Type<unknown> }).constructor;
		const mapper = this.mappers.get(eventType);

		return mapper?.toPayload(event);
	}

	get registeredEvents(): Type<unknown>[] {
		return Array.from(this.mappers.keys());
	}

	hasMappers(): boolean {
		return this.mappers.size > 0;
	}
}
