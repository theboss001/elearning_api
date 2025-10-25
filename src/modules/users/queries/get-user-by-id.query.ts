import { FindOneOptions } from 'typeorm';
import { UserEntity } from '@entities/user.entity';

export class GetUserByIdQuery {
	constructor(
		public readonly userId: string,
		public readonly options?: FindOneOptions<UserEntity>,
		public readonly lang?: string,
	) {}
}
