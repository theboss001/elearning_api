import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetActiveUsersQuery } from '../../queries/get-active-users.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetActiveUsersQuery)
export class GetActiveUsersHandler implements IQueryHandler<GetActiveUsersQuery, UserEntity[]> {
	private readonly logger = new Logger(GetActiveUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetActiveUsersQuery): Promise<UserEntity[]> {
		const { days, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting active users for last ${days || 'default'} days`);

		try {
			const users = await this.userRepository.getActiveUsers(days);
			this.logger.log(`Retrieved ${users.length} active users`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error getting active users: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
