import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserRetentionStatsQuery } from '../../queries/get-user-retention-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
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
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserRetentionStatsQuery): Promise<RetentionStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log('Getting user retention stats');

		try {
			const stats = await this.userRepository.getUserRetentionStats();
			this.logger.log('Retrieved user retention stats');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user retention stats: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting user retention stats',
				lang,
			);
		}
	}
}
