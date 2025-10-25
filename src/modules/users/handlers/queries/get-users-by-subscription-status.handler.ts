import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUsersBySubscriptionStatusQuery } from '../../queries/get-users-by-subscription-status.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersBySubscriptionStatusQuery)
export class GetUsersBySubscriptionStatusHandler implements IQueryHandler<GetUsersBySubscriptionStatusQuery, UserEntity[]> {
	private readonly logger = new Logger(GetUsersBySubscriptionStatusHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUsersBySubscriptionStatusQuery): Promise<UserEntity[]> {
		const { status, lang } = query;

		// Input validation
		if (!status) {
			this.logger.warn(`Missing required parameter: status`);
			await this.exceptionService.BadRequestException(
				'user.subscriptionStatusRequired',
				'Missing required subscription status',
				lang,
			);
		}

		this.logger.log(`Getting users by subscription status: ${status}`);

		try {
			const users = await this.userRepository.findUsersBySubscriptionStatus(status);
			this.logger.log(`Query success: status=${status}, count=${users.length}`);
			return users ?? [];
		} catch (error) {
			this.logger.error(`Unexpected error in GetUsersBySubscriptionStatusHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to retrieve users with subscription status ${status}`,
				lang,
			);
		}
	}
}
