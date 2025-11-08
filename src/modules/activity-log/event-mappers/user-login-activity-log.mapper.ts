import { Injectable } from '@nestjs/common';
import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';
import { UserLogInEvent } from '@modules/auth/events/cmd';
import { ActivityLogEventMapper, ActivityLogEventPayload } from './activity-log-event.types';

@Injectable()
export class UserLoginActivityLogMapper implements ActivityLogEventMapper<UserLogInEvent> {
	readonly eventType = UserLogInEvent;

	toPayload(event: UserLogInEvent): ActivityLogEventPayload | undefined {
		const user = event.user;

		if (!user) {
			return undefined;
		}

		return {
			subject: user.getSubjectType?.(),
			subjectId: user.id,
			action: ActivityActionEnum.LOGGED_IN,
			countryId: user.countryId,
			countryName: user.country?.name,
			actorType: ActorTypeEnum.USER,
			actorId: user.id,
			metadata: {
				email: user.email,
				userName: user.userName,
				ipAddress: event.ipAddress,
				loggedAt: new Date().toISOString(),
			},
			device: event.deviceId,
			userAgent: event.userAgent,
		};
	}
}
