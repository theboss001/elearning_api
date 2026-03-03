import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { SearchUsersQuery } from '../../queries/search-users.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(SearchUsersQuery)
export class SearchUsersHandler implements IQueryHandler<SearchUsersQuery, UserEntity[]> {
	private readonly logger = new Logger(SearchUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: SearchUsersQuery): Promise<UserEntity[]> {
		const { searchTerm, options, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Searching users with term: ${searchTerm}`);

		try {
			const users = await this.userRepository.searchUsers(searchTerm, options);
			this.logger.log(`Found ${users.length} users matching search term`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error searching users: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
