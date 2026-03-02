import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserConversionStatsQuery } from '../../queries/get-user-conversion-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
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
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserConversionStatsQuery): Promise<ConversionStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log('Getting user conversion stats');

		try {
			const stats = await this.userRepository.getUserConversionStats();
			this.logger.log('Retrieved user conversion stats');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user conversion stats: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting user conversion stats',
				lang,
			);
		}
	}
}
