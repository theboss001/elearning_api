import { UserEntity } from '@entities/user.entity';

export class UserRegistrationEvent {
	constructor(
		public readonly user: UserEntity,
		public readonly lang?: string,
	) {}
}
