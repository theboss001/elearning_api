import { Saga, ofType } from '@nestjs/cqrs';
import { UserLogInEvent } from '../events';
import { map, Observable } from 'rxjs';
import { UpdateUserLastLoginCommand } from '../commands/cmd';

export class UserLoginSaga {
	@Saga()
	UserLogin = (
		event$: Observable<UserLogInEvent>,
	): Observable<UpdateUserLastLoginCommand> => {
		return event$.pipe(
			ofType(UserLogInEvent),
			map(
				(event: UserLogInEvent) =>
					new UpdateUserLastLoginCommand(event.user.id),
			),
		);
	};
}
