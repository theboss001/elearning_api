import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException } from '@nestjs/common';
import { GetUserByEmailOrUserNameQuery } from '../../queries/get-user-by-email-or-username.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByEmailOrUserNameQuery)
export class GetUserByEmailOrUserNameHandler implements IQueryHandler<
	GetUserByEmailOrUserNameQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserByEmailOrUserNameHandler.name);

	constructor(private readonly userRepository: UserRepository) {}

	async execute(query: GetUserByEmailOrUserNameQuery): Promise<UserEntity | null> {
		const { identifier, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user by email or username: ${identifier}`);

		try {
			const user = await this.userRepository.findByEmailOrUserName(identifier);
			this.logger.log(`Query success: identifier=${identifier}, found=${!!user}`);
			return user ?? null;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserByEmailOrUserNameHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('Failed to get user by email or username');
		}
	}
}
