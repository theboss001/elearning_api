import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserDemographicsQuery } from '../../queries/get-user-demographics.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { DemographicsStats } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserDemographicsQuery)
export class GetUserDemographicsHandler implements IQueryHandler<
	GetUserDemographicsQuery,
	DemographicsStats
> {
	private readonly logger = new Logger(GetUserDemographicsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserDemographicsQuery): Promise<DemographicsStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log('Getting user demographics');

		try {
			const stats = await this.userRepository.getUserDemographics();
			this.logger.log('Retrieved user demographics');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user demographics: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
