import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserEngagementStatsQuery } from '../../queries/get-user-engagement-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { EngagementStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserEngagementStatsQuery)
export class GetUserEngagementStatsHandler implements IQueryHandler<
	GetUserEngagementStatsQuery,
	EngagementStats
> {
	private readonly logger = new Logger(GetUserEngagementStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserEngagementStatsQuery): Promise<EngagementStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log('Getting user engagement stats');

		try {
			const stats = await this.userRepository.getUserEngagementStats();
			this.logger.log('Retrieved user engagement stats');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user engagement stats: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting user engagement stats',
				lang,
			);
		}
	}
}
