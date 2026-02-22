import { FindOneOptions } from 'typeorm';
import { UserEntity } from '@entities/user.entity';
import { AuthContext } from '@interfaces/auth';

export class GetUserByIdQuery {
	constructor(
		public readonly userId: string,
		public readonly options?: FindOneOptions<UserEntity>,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
