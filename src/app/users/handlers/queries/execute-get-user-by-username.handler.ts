import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserByUserNameQuery } from '../../queries/get-user-by-username.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByUserNameQuery)
export class GetUserByUserNameHandler implements IQueryHandler<
	GetUserByUserNameQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserByUserNameHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserByUserNameQuery): Promise<UserEntity | null> {
		const { userName, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user by username: ${userName}`);

		try {
			const user = await this.userRepository.findByUserName(userName);
			this.logger.log(`Query success: userName=${userName}, found=${!!user}`);
			return user ?? null;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserByUserNameHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
