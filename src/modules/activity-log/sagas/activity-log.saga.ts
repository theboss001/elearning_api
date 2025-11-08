import { Injectable, Logger } from '@nestjs/common';
import { Saga, ofType } from '@nestjs/cqrs';
import { map, Observable } from 'rxjs';
import { LogUserActivityCommand } from '../commands/impl/log-user-activity.command';
import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';
import { UserLogInEvent } from '@modules/auth/events/cmd';
import { UserRegistrationEvent } from '@modules/users/events';

@Injectable()
export class ActivityLogSaga {
	private readonly logger = new Logger(ActivityLogSaga.name);

	@Saga()
	userRegistrationSaga = (
		event$: Observable<UserRegistrationEvent>,
	): Observable<LogUserActivityCommand> => {
		return event$.pipe(
			ofType(UserRegistrationEvent),
			map((event: UserRegistrationEvent) => {
				this.logger.log(`Logging user registration activity for user: ${event.user.id}`);
				return new LogUserActivityCommand(
					event.user.getSubjectType(),
					event.user.id,
					ActivityActionEnum.CREATED,
					event.user.countryId,
					event.user.country?.name,
					ActorTypeEnum.USER,
					event.user.id,
					{
						email: event.user.email,
						userName: event.user.userName,
						registrationLang: event.lang,
					},
				);
			}),
		);
	};

	@Saga()
	userLoginSaga = (event$: Observable<UserLogInEvent>): Observable<LogUserActivityCommand> => {
		return event$.pipe(
			ofType(UserLogInEvent),
			map((event: UserLogInEvent) => {
				this.logger.log(`Logging successful login activity for user: ${event.user.id}`);

				return new LogUserActivityCommand(
					event.user.getSubjectType(),
					event.user.id,
					ActivityActionEnum.LOGGED_IN,
					event.user.countryId,
					event.user.country?.name || 'Unknown',
					ActorTypeEnum.USER,
					event.user.id,
					{
						email: event.user.email,
						userName: event.user.userName,
						ipAddress: event.ipAddress,
						loggedAt: new Date().toISOString(),
					},
					event.deviceId,
					event.userAgent,
				);
			}),
		);
	};
}
