import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';
import { Type } from '@nestjs/common';

export interface ActivityLogEventPayload {
	subject: string;
	subjectId: string;
	action: ActivityActionEnum;
	countryId: string;
	countryName: string;
	actorType: ActorTypeEnum;
	actorId?: string;
	metadata?: Record<string, unknown>;
	device?: string;
	userAgent?: string;
}

export interface ActivityLogEventMapper<TEvent = unknown> {
	readonly eventType: Type<TEvent>;
	toPayload(event: TEvent): ActivityLogEventPayload | undefined;
}
