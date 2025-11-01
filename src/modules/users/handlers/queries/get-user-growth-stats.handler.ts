import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserGrowthStatsQuery } from '../../queries/get-user-growth-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { GrowthStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserGrowthStatsQuery)
export class GetUserGrowthStatsHandler
	implements IQueryHandler<GetUserGrowthStatsQuery, GrowthStats>
{
	private readonly logger = new Logger(GetUserGrowthStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserGrowthStatsQuery): Promise<GrowthStats> {
		const { startDate, endDate, lang } = query;

		// Input validation
		if (!startDate || !endDate) {
			this.logger.warn(`Missing required parameters: startDate or endDate`);
			await this.exceptionService.BadRequestException(
				'user.growthStatsDateRequired',
				'Missing required start or end date',
				lang,
			);
		}

		this.logger.log(
			`Getting user growth stats from ${startDate?.toISOString()} to ${endDate?.toISOString()}`,
		);

		try {
			const stats = await this.userRepository.getUserGrowthStats(
				startDate,
				endDate,
			);
			this.logger.log(
				`Query success: startDate=${startDate?.toISOString()}, endDate=${endDate?.toISOString()}`,
			);
			return stats;
		} catch (error) {
			this.logger.error(
				`Unexpected error in GetUserGrowthStatsHandler: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				'Error getting user growth stats',
				lang,
			);
		}
	}
}
