import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUsersByStatusQuery } from '../../queries/get-users-by-status.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersByStatusQuery)
export class GetUsersByStatusHandler implements IQueryHandler<GetUsersByStatusQuery, UserEntity[]> {
	private readonly logger = new Logger(GetUsersByStatusHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUsersByStatusQuery): Promise<UserEntity[]> {
		const { status, lang } = query;

		// Input validation
		if (!status) {
			this.logger.warn(`Missing required parameter: status`);
			await this.exceptionService.BadRequestException('user.statusRequired', 'Missing required user status', lang);
		}

		this.logger.log(`Getting users by status: ${status}`);

		try {
			const users = await this.userRepository.findUsersByActivationStatus(status);
			this.logger.log(`Query success: status=${status}, count=${users.length}`);
			return users ?? [];
		} catch (error) {
			this.logger.error(`Unexpected error in GetUsersByStatusHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error getting users by status', lang);
		}
	}
}
