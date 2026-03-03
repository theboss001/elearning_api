import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetTopPerformersQuery } from '../../queries/get-top-performers.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetTopPerformersQuery)
export class GetTopPerformersHandler implements IQueryHandler<GetTopPerformersQuery, UserEntity[]> {
	private readonly logger = new Logger(GetTopPerformersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetTopPerformersQuery): Promise<UserEntity[]> {
		const { limit, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting top performers with limit: ${limit || 'default'}`);

		try {
			const users = await this.userRepository.getTopPerformers(limit);
			this.logger.log(`Retrieved ${users.length} top performers`);
			return users ?? [];
		} catch (error: any) {
			this.logger.error(`Error getting top performers: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
