import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetUsersByStatusQuery } from '../../queries/get-users-by-status.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersByStatusQuery)
export class GetUsersByStatusHandler implements IQueryHandler<GetUsersByStatusQuery, UserEntity[]> {
	private readonly logger = new Logger(GetUsersByStatusHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUsersByStatusQuery): Promise<UserEntity[]> {
		const { status, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting users by status: ${status}`);

		try {
			const users = await this.userRepository.findUsersByActivationStatus(status);
			this.logger.log(`Query success: status=${status}, count=${users.length}`);
			return users ?? [];
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUsersByStatusHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
