import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserByUserNameQuery } from '../../queries/get-user-by-username.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByUserNameQuery)
export class GetUserByUserNameHandler implements IQueryHandler<GetUserByUserNameQuery, UserEntity | null> {
	private readonly logger = new Logger(GetUserByUserNameHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserByUserNameQuery): Promise<UserEntity | null> {
		const { userName, lang } = query;

		// Input validation
		if (!userName) {
			this.logger.warn(`Missing required parameter: userName`);
			await this.exceptionService.BadRequestException('user.usernameRequired', 'Missing required username', lang);
		}

		this.logger.log(`Getting user by username: ${userName}`);

		try {
			const user = await this.userRepository.findByUserName(userName);
			this.logger.log(`Query success: userName=${userName}, found=${!!user}`);
			return user ?? null;
		} catch (error) {
			this.logger.error(`Unexpected error in GetUserByUserNameHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error getting user by username', lang);
		}
	}
}
