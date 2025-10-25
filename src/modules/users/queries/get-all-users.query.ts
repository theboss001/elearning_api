import { FindManyOptions } from 'typeorm';
import { UserEntity } from '@entities/user.entity';
import { PaginationOptions } from '@repositories/typeorm-repository/typeorm-repository';

export class GetAllUsersQuery {
	constructor(
		public readonly options?: FindManyOptions<UserEntity> & PaginationOptions,
		public readonly lang?: string,
	) {}
}
