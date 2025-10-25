import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUsersByCountryQuery } from '../../queries/get-users-by-country.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersByCountryQuery)
export class GetUsersByCountryHandler implements IQueryHandler<GetUsersByCountryQuery, UserEntity[]> {
	private readonly logger = new Logger(GetUsersByCountryHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUsersByCountryQuery): Promise<UserEntity[]> {
		const { countryId, lang } = query;

		this.logger.log(`Getting users by country: ${countryId}`);

		try {
			const users = await this.userRepository.findUsersByCountry(countryId);
			if (Array.isArray(users) && users.length === 0) {
				this.logger.warn('No users found');
				await this.exceptionService.NotFoundException('user.notFoundUsers', 'No users found', lang);
			}
			this.logger.log(`Found ${users.length} users from country ${countryId}`);
			return users;
		} catch (error) {
			this.logger.error(`Error getting users by country: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error getting users by country', lang);
		}
	}
}
