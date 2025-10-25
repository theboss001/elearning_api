import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserByEmailOrUserNameQuery } from '../../queries/get-user-by-email-or-username.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByEmailOrUserNameQuery)
export class GetUserByEmailOrUserNameHandler implements IQueryHandler<GetUserByEmailOrUserNameQuery, UserEntity | null> {
	private readonly logger = new Logger(GetUserByEmailOrUserNameHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserByEmailOrUserNameQuery): Promise<UserEntity | null> {
		const { identifier, lang } = query;

		// Input validation
		if (!identifier) {
			this.logger.warn(`Missing required parameter: identifier`);
			await this.exceptionService.BadRequestException('user.identifierRequired', 'Missing required identifier', lang);
		}

		this.logger.log(`Getting user by email or username: ${identifier}`);

		try {
			const user = await this.userRepository.findByEmailOrUserName(identifier);
			this.logger.log(`Query success: identifier=${identifier}, found=${!!user}`);
			return user ?? null;
		} catch (error) {
			this.logger.error(`Unexpected error in GetUserByEmailOrUserNameHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to retrieve user with identifier ${identifier}`,
				lang,
			);
		}
	}
}
