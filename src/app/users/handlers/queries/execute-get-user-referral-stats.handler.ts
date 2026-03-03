import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserReferralStatsQuery } from '../../queries/get-user-referral-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ReferralStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserReferralStatsQuery)
export class GetUserReferralStatsHandler implements IQueryHandler<
	GetUserReferralStatsQuery,
	ReferralStats
> {
	private readonly logger = new Logger(GetUserReferralStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserReferralStatsQuery): Promise<ReferralStats> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting referral stats for user ID: ${userId}`);

		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			this.exceptionService.BadRequestException(
				'user.idRequired',
				'Missing required user ID',
				lang,
			);
		}

		try {
			const stats = await this.userRepository.getReferralStats(userId);
			this.logger.log(`Retrieved referral stats for user ID: ${userId}`);
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user referral stats: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting user referral stats',
				lang,
			);
		}
	}
}
