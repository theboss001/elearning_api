import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetTopPerformersQuery } from '../../queries/get-top-performers.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetTopPerformersQuery)
export class GetTopPerformersHandler implements IQueryHandler<GetTopPerformersQuery, UserEntity[]> {
	private readonly logger = new Logger(GetTopPerformersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetTopPerformersQuery): Promise<UserEntity[]> {
		const { limit, lang } = query;

		this.logger.log(`Getting top performers with limit: ${limit || 'default'}`);

		if (limit !== undefined && (typeof limit !== 'number' || limit < 0)) {
			this.logger.warn(`Invalid limit parameter: ${limit}`);
			await this.exceptionService.BadRequestException('user.limitInvalid', 'Limit must be a non-negative number', lang);
		}

		try {
			const users = await this.userRepository.getTopPerformers(limit);

			this.logger.log(`Retrieved ${users.length} top performers`);
			return users ?? [];
		} catch (error) {
			this.logger.error(`Error getting top performers: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error getting top performers', lang);
		}
	}
}
