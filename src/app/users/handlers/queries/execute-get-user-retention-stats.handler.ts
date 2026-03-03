import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserRetentionStatsQuery } from '../../queries/get-user-retention-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { RetentionStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserRetentionStatsQuery)
export class GetUserRetentionStatsHandler implements IQueryHandler<
	GetUserRetentionStatsQuery,
	RetentionStats
> {
	private readonly logger = new Logger(GetUserRetentionStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserRetentionStatsQuery): Promise<RetentionStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log('Getting user retention stats');

		try {
			const stats = await this.userRepository.getUserRetentionStats();
			this.logger.log('Retrieved user retention stats');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user retention stats: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
