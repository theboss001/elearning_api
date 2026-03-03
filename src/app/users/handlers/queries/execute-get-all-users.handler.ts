import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetAllUsersQuery } from '../../queries/get-all-users.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetAllUsersQuery)
export class GetAllUsersHandler implements IQueryHandler<GetAllUsersQuery, UserEntity[] | any> {
	private readonly logger = new Logger(GetAllUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetAllUsersQuery): Promise<UserEntity[]> {
		const { options, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log('Getting all users');

		try {
			const users = (await this.userRepository.findAll(options)) as UserEntity[];
			this.logger.log(`Query success: count=${users.length}`);
			return users ?? [];
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetAllUsersHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
