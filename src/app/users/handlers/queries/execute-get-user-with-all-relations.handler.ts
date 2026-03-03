import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserWithAllRelationsQuery } from '../../queries/get-user-with-all-relations.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserWithAllRelationsQuery)
export class GetUserWithAllRelationsHandler implements IQueryHandler<
	GetUserWithAllRelationsQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserWithAllRelationsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserWithAllRelationsQuery): Promise<UserEntity | null> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting user with all relations for ID: ${userId}`);

		try {
			// Check if user exists first
			const user = await this.userRepository.findById(userId);
			if (!user) {
				this.logger.warn(`User with ID ${userId} not found`);
				this.exceptionService.NotFoundException(
					'user.notFound',
					`User with ID ${userId} does not exist`,
					lang,
				);
			}

			const userWithRelations = await this.userRepository.getUserWithAllRelations(userId);

			if (!userWithRelations) {
				this.logger.warn(`User with ID ${userId} not found with all relations`);
				this.exceptionService.NotFoundException(
					'user.notFound',
					`User with ID ${userId} does not exist`,
					lang,
				);
			}

			this.logger.log(`Retrieved user with all relations for ID: ${userId}`);
			return userWithRelations;
		} catch (error: any) {
			this.logger.error(
				`Error getting user with all relations: ${error.message}`,
				error.stack,
			);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				`Failed to retrieve user with all relations for ID ${userId}`,
				lang,
			);
		}
	}
}
