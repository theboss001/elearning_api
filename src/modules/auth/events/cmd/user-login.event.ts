import { UserEntity } from '@entities/user.entity';

export class UserLogInEvent {
	constructor(
		public readonly user: UserEntity,
		public readonly lang?: string,
		public readonly ipAddress?: string,
		public readonly userAgent?: string,
		public readonly deviceId?: string,
	) {}
}
