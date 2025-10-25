import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetLeaderboardQuery } from '../../queries/get-leaderboard.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetLeaderboardQuery)
export class GetLeaderboardHandler implements IQueryHandler<GetLeaderboardQuery, UserEntity[]> {
	private readonly logger = new Logger(GetLeaderboardHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetLeaderboardQuery): Promise<UserEntity[]> {
		const { limit, lang } = query;

		// Input validation
		if (limit !== undefined && (typeof limit !== 'number' || limit < 0)) {
			this.logger.warn(`Invalid limit parameter: ${limit}`);
			await this.exceptionService.BadRequestException('leaderboard.limitInvalid', 'Limit must be a non-negative number', lang);
		}

		this.logger.log(`Getting leaderboard with limit: ${limit ?? 'default'}`);

		try {
			const users = await this.userRepository.getLeaderboard(limit);
			this.logger.log(`Query success: limit=${limit ?? 'default'}, count=${users.length}`);
			return users ?? [];
		} catch (error) {
			this.logger.error(`Unexpected error in GetLeaderboardHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error getting leaderboard', lang);
		}
	}
}
