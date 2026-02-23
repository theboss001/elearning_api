import { UserRegistrationEvent } from "@app/users";
import { ActivityActionEnum, ActorTypeEnum } from "@enums/activity-log";
import { Injectable } from "@nestjs/common";
import { ActivityLogEventMapper, ActivityLogEventPayload } from "./activity-log-event.types";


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

		delete(user.password)
		delete(user.refreshToken);
		return {
			subject: user.getSubjectType?.(),
			subjectId: user.id,
			action: ActivityActionEnum.CREATED,
			countryId: user.countryId,
			countryName: user.country?.name,
			actorType: ActorTypeEnum.USER,
			actorId: user.id,
			metadata: {
				raw: user,
				lang: event.lang
			},
		};
	}
}
