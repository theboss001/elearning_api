import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUsersByCountryQuery } from '../../queries/get-users-by-country.query';
import { UserRepository } from '@repositories/user-repository';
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
	) {}

	async execute(query: GetUsersByCountryQuery): Promise<UserEntity[]> {
		const { countryId, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting users by country: ${countryId}`);

		try {
			const users = await this.userRepository.findUsersByCountry(countryId);
			this.logger.log(`Found ${users.length} users from country ${countryId}`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error getting users by country: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
