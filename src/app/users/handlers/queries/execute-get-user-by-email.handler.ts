import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserByEmailQuery } from '../../queries/get-user-by-email.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByEmailQuery)
export class GetUserByEmailHandler implements IQueryHandler<
	GetUserByEmailQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserByEmailHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserByEmailQuery): Promise<UserEntity | null> {
		const { email, includePassword, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user by email: ${email}`);

		try {
			const user = await this.userRepository.findByEmail(email, includePassword);
			this.logger.log(`Query success: email=${email}, found=${!!user}`);
			return user ?? null;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserByEmailHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
