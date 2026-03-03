import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserWithCertificatesQuery } from '../../queries/get-user-with-certificates.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserWithCertificatesQuery)
export class GetUserWithCertificatesHandler implements IQueryHandler<
	GetUserWithCertificatesQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserWithCertificatesHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserWithCertificatesQuery): Promise<UserEntity | null> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user with certificates for ID: ${userId}`);

		try {
			const userWithCertificates = await this.userRepository.getUserWithCertificates(userId);
			this.logger.log(`Query success: userId=${userId}, found=${!!userWithCertificates}`);
			return userWithCertificates ?? null;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserWithCertificatesHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
