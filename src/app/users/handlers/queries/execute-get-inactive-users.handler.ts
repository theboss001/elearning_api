import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInactiveUsersQuery } from '../../queries/get-inactive-users.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetInactiveUsersQuery)
export class GetInactiveUsersHandler implements IQueryHandler<GetInactiveUsersQuery, UserEntity[]> {
	private readonly logger = new Logger(GetInactiveUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInactiveUsersQuery): Promise<UserEntity[]> {
		const { daysSinceLastActive, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting inactive users for last ${daysSinceLastActive} days`);

		try {
			const users = await this.userRepository.findInactiveUsers(daysSinceLastActive);
			this.logger.log(`Retrieved ${users.length} inactive users`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error getting inactive users: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting inactive users',
				lang,
			);
		}
	}
}
