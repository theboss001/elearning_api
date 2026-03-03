import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import {
	Logger,
	InternalServerErrorException,
	BadRequestException,
	HttpException,
} from '@nestjs/common';
import { GetUserReferralStatsQuery } from '../../queries/get-user-referral-stats.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ReferralStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserReferralStatsQuery)
export class GetUserReferralStatsHandler implements IQueryHandler<
	GetUserReferralStatsQuery,
	ReferralStats
> {
	private readonly logger = new Logger(GetUserReferralStatsHandler.name);

	constructor(private readonly userRepository: UserRepository) {}

	async execute(query: GetUserReferralStatsQuery): Promise<ReferralStats> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting referral stats for user ID: ${userId}`);

		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			throw new BadRequestException('User ID is required');
		}

		try {
			const stats = await this.userRepository.getReferralStats(userId);
			this.logger.log(`Retrieved referral stats for user ID: ${userId}`);
			return stats;
		} catch (error: unknown) {
			if (error instanceof HttpException) throw error;
			this.logger.error(
				`Error getting user referral stats: ${error instanceof Error ? error.message : String(error)}`,
				error instanceof Error ? error.stack : undefined,
			);
			throw new InternalServerErrorException('Failed to get user referral stats');
		}
	}
}
