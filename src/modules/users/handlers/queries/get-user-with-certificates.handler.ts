import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserWithCertificatesQuery } from '../../queries/get-user-with-certificates.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserWithCertificatesQuery)
export class GetUserWithCertificatesHandler implements IQueryHandler<GetUserWithCertificatesQuery, UserEntity | null> {
	private readonly logger = new Logger(GetUserWithCertificatesHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserWithCertificatesQuery): Promise<UserEntity | null> {
		const { userId, lang } = query;

		// Input validation
		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			await this.exceptionService.BadRequestException('user.idRequired', 'Missing required user ID', lang);
		}

		this.logger.log(`Getting user with certificates for ID: ${userId}`);

		try {
			const userWithCertificates = await this.userRepository.getUserWithCertificates(userId);
			this.logger.log(`Query success: userId=${userId}, found=${!!userWithCertificates}`);
			return userWithCertificates ?? null;
		} catch (error) {
			this.logger.error(`Unexpected error in GetUserWithCertificatesHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to retrieve user with certificates for ID ${userId}`,
				lang,
			);
		}
	}
}
