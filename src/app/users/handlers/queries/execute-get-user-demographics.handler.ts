import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserDemographicsQuery } from '../../queries/get-user-demographics.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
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
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserDemographicsQuery): Promise<DemographicsStats> {
		const { lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log('Getting user demographics');

		try {
			const stats = await this.userRepository.getUserDemographics();
			this.logger.log('Retrieved user demographics');
			return stats;
		} catch (error: any) {
			this.logger.error(`Error getting user demographics: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error getting user demographics',
				lang,
			);
		}
	}
}
