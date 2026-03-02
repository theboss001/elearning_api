import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUsersByCountryQuery } from '../../queries/get-users-by-country.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersByCountryQuery)
export class GetUsersByCountryHandler implements IQueryHandler<
	GetUsersByCountryQuery,
	UserEntity[]
> {
	private readonly logger = new Logger(GetUsersByCountryHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUsersByCountryQuery): Promise<UserEntity[]> {
		const { countryId, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting users by country: ${countryId}`);

		try {
			const users = await this.userRepository.findUsersByCountry(countryId);
			this.logger.log(`Found ${users.length} users from country ${countryId}`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error getting users by country: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting users by country',
				lang,
			);
		}
	}
}
