import { Injectable } from '@nestjs/common';
import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';
import { UserRegistrationEvent } from '@modules/users/events';
import { ActivityLogEventMapper, ActivityLogEventPayload } from './activity-log-event.types';

@Injectable()
export class UserRegistrationActivityLogMapper
	implements ActivityLogEventMapper<UserRegistrationEvent>
{
	readonly eventType = UserRegistrationEvent;

	toPayload(event: UserRegistrationEvent): ActivityLogEventPayload | undefined {
		const user = event.user;

		if (!user) {
			return undefined;
		}

		return {
			subject: user.getSubjectType?.(),
			subjectId: user.id,
			action: ActivityActionEnum.CREATED,
			countryId: user.countryId,
			countryName: user.country?.name,
			actorType: ActorTypeEnum.USER,
			actorId: user.id,
			metadata: {
				email: user.email,
				userName: user.userName,
				registrationLang: event.lang,
			},
		};
	}
}
