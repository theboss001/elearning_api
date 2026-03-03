import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException, NotFoundException} from '@nestjs/common';
import { GetUserWithAllRelationsQuery } from '../../queries/get-user-with-all-relations.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserWithAllRelationsQuery)
export class GetUserWithAllRelationsHandler implements IQueryHandler<
	GetUserWithAllRelationsQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserWithAllRelationsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserWithAllRelationsQuery): Promise<UserEntity | null> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user with all relations for ID: ${userId}`);

		try {
			// Check if user exists first
			const user = await this.userRepository.findById(userId);
			if (!user) {
				this.logger.warn(`User with ID ${userId} not found`);
				throw new NotFoundException('Resource not found');
			}

			const userWithRelations = await this.userRepository.getUserWithAllRelations(userId);

			if (!userWithRelations) {
				this.logger.warn(`User with ID ${userId} not found with all relations`);
				throw new NotFoundException('Resource not found');
			}

			this.logger.log(`Retrieved user with all relations for ID: ${userId}`);
			return userWithRelations;
		} catch (error: any) {
			this.logger.error(
				`Error getting user with all relations: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
