import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetLeaderboardQuery } from '../../queries/get-leaderboard.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetLeaderboardQuery)
export class GetLeaderboardHandler implements IQueryHandler<GetLeaderboardQuery, UserEntity[]> {
	private readonly logger = new Logger(GetLeaderboardHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetLeaderboardQuery): Promise<UserEntity[]> {
		const { limit, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting leaderboard with limit: ${limit ?? 'default'}`);

		try {
			const users = await this.userRepository.getLeaderboard(limit);
			this.logger.log(`Query success: limit=${limit ?? 'default'}, count=${users.length}`);
			return users ?? [];
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetLeaderboardHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
