import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException } from '@nestjs/common';
import { GetUsersBySubscriptionStatusQuery } from '../../queries/get-users-by-subscription-status.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersBySubscriptionStatusQuery)
export class GetUsersBySubscriptionStatusHandler implements IQueryHandler<
	GetUsersBySubscriptionStatusQuery,
	UserEntity[]
> {
	private readonly logger = new Logger(GetUsersBySubscriptionStatusHandler.name);

	constructor(private readonly userRepository: UserRepository) {}

	async execute(query: GetUsersBySubscriptionStatusQuery): Promise<UserEntity[]> {
		const { status, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting users by subscription status: ${status}`);

		try {
			const users = await this.userRepository.findUsersBySubscriptionStatus(status);
			this.logger.log(`Query success: status=${status}, count=${users.length}`);
			return users ?? [];
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUsersBySubscriptionStatusHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('Failed to get users by subscription status');
		}
	}
}
