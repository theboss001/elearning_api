import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException, BadRequestException} from '@nestjs/common';
import { GetUserGrowthStatsQuery } from '../../queries/get-user-growth-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { GrowthStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserGrowthStatsQuery)
export class GetUserGrowthStatsHandler implements IQueryHandler<
	GetUserGrowthStatsQuery,
	GrowthStats
> {
	private readonly logger = new Logger(GetUserGrowthStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserGrowthStatsQuery): Promise<GrowthStats> {
		const { startDate, endDate, lang, authContext } = query;

		assertAdminAccess(authContext);

		// Input validation
		if (!startDate || !endDate) {
			this.logger.warn(`Missing required parameters: startDate or endDate`);
			throw new BadRequestException('Bad request');
		}

		this.logger.log(
			`Getting user growth stats from ${startDate?.toISOString()} to ${endDate?.toISOString()}`,
		);

		try {
			const stats = await this.userRepository.getUserGrowthStats(startDate, endDate);
			this.logger.log(
				`Query success: startDate=${startDate?.toISOString()}, endDate=${endDate?.toISOString()}`,
			);
			return stats;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserGrowthStatsHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
