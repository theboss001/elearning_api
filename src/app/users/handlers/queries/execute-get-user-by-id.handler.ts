import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUserByIdQuery } from '../../queries/get-user-by-id.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery, UserEntity | null> {
	private readonly logger = new Logger(GetUserByIdHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserByIdQuery): Promise<UserEntity | null> {
		const { userId, options, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user by ID: ${userId}`);

		try {
			const user = await this.userRepository.findById(userId, options);
			this.logger.log(`Query success: userId=${userId}, found=${!!user}`);
			return user ?? null;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserByIdHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
