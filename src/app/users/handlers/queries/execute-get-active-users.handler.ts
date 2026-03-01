import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetActiveUsersQuery } from '../../queries/get-active-users.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetActiveUsersQuery)
export class GetActiveUsersHandler implements IQueryHandler<GetActiveUsersQuery, UserEntity[]> {
	private readonly logger = new Logger(GetActiveUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetActiveUsersQuery): Promise<UserEntity[]> {
		const { days, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting active users for last ${days || 'default'} days`);

		try {
			const users = await this.userRepository.getActiveUsers(days);
			this.logger.log(`Retrieved ${users.length} active users`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error getting active users: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting active users',
				lang,
			);
		}
	}
}
