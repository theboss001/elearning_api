import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserByEmailQuery } from '../../queries/get-user-by-email.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByEmailQuery)
export class GetUserByEmailHandler implements IQueryHandler<GetUserByEmailQuery, UserEntity | null> {
	private readonly logger = new Logger(GetUserByEmailHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserByEmailQuery): Promise<UserEntity | null> {
		const { email, includePassword, lang } = query;

		// Input validation
		if (!email) {
			this.logger.warn(`Missing required parameter: email`);
			await this.exceptionService.BadRequestException('user.emailRequired', 'Missing required email', lang);
		}

		this.logger.log(`Getting user by email: ${email}`);

		try {
			const user = await this.userRepository.findByEmail(email, includePassword);
			this.logger.log(`Query success: email=${email}, found=${!!user}`);
			return user ?? null;
		} catch (error) {
			this.logger.error(`Unexpected error in GetUserByEmailHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error getting user by email', lang);
		}
	}
}
