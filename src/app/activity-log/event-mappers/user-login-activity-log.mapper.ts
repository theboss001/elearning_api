import { UserLogInEvent } from "@common/auth/events";
import { ActivityActionEnum, ActorTypeEnum } from "@enums/activity-log";
import { Injectable } from "@nestjs/common";
import { ActivityLogEventMapper, ActivityLogEventPayload } from "./activity-log-event.types";


@Injectable()
export class UserLoginActivityLogMapper implements ActivityLogEventMapper<UserLogInEvent> {
	readonly eventType = UserLogInEvent;

	toPayload(event: UserLogInEvent): ActivityLogEventPayload | undefined {
		const user = event.user;

		if (!user) {
			return undefined;
		}

		delete(user.password);
		delete(user.refreshToken);
		
		return {
			subject: user.getSubjectType?.(),
			subjectId: user.id,
			action: ActivityActionEnum.LOGGED_IN,
			countryId: user.countryId,
			countryName: user.country?.name,
			actorType: ActorTypeEnum.USER,
			actorId: user.id,
			metadata: {
				ipAddress: event.ipAddress,
				loggedAt: new Date().toISOString(),
				raw: user,
			},
			device: event.deviceId,
			userAgent: event.userAgent,
		};
	}
}
