import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserConversionStatsQuery } from '../../queries/get-user-conversion-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ConversionStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserConversionStatsQuery)
export class GetUserConversionStatsHandler implements IQueryHandler<
	GetUserConversionStatsQuery,
	ConversionStats
> {
	private readonly logger = new Logger(GetUserConversionStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserConversionStatsQuery): Promise<ConversionStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log('Getting user conversion stats');

		try {
			const stats = await this.userRepository.getUserConversionStats();
			this.logger.log('Retrieved user conversion stats');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user conversion stats: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
