import { ofType, Saga } from '@nestjs/cqrs';
import { map, Observable } from 'rxjs';
import { UserRegistrationEvent } from './events';
import { Logger } from '@nestjs/common';
import { SendEmailVerificationCommand } from '@modules/email';

export class UsersSaga {
	private readonly logger = new Logger(UsersSaga.name);
	@Saga()
	userRegistrationSaga = (
		event$: Observable<UserRegistrationEvent>,
	): Observable<SendEmailVerificationCommand> => {
		return event$.pipe(
			ofType(UserRegistrationEvent),
			map(event => {
				this.logger.log(
					`Sending account verification email to user with ID: ${event.user.id}`,
				);
				return new SendEmailVerificationCommand(
					event.user.email,
					event.user.id,
					event.lang,
				);
			}),
		);
	};
}
