import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserByIdQuery } from '../../queries/get-user-by-id.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery, UserEntity | null> {
	private readonly logger = new Logger(GetUserByIdHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserByIdQuery): Promise<UserEntity | null> {
		const { userId, options, lang } = query;

		// Input validation
		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			await this.exceptionService.BadRequestException('user.idRequired', 'Missing required user ID', lang);
		}

		this.logger.log(`Getting user by ID: ${userId}`);

		try {
			const user = await this.userRepository.findById(userId, options);
			this.logger.log(`Query success: userId=${userId}, found=${!!user}`);
			return user ?? null;
		} catch (error) {
			this.logger.error(`Unexpected error in GetUserByIdHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to retrieve user by ID ${userId}`,
				lang,
			);
		}
	}
}
