import { UserEntity } from '@entities/user.entity';

export class UserLogInEvent {
	constructor(public readonly user: UserEntity) {}
}
