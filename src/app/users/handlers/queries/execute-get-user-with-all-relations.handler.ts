import { GetUserWithAllRelationsQuery } from '@app/users/queries';
import { UserEntity } from '@entities/user.entity';
import { Logger, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';

@QueryHandler(GetUserWithAllRelationsQuery)
export class GetUserWithAllRelationsHandler implements IQueryHandler<
	GetUserWithAllRelationsQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserWithAllRelationsHandler.name);

	constructor(private readonly userRepository: UserRepository) {}

	async execute(query: GetUserWithAllRelationsQuery): Promise<UserEntity | null> {
		const { userId, authContext } = query;

		assertAdminAccess(authContext);

		this.logger.log(`Getting user with all relations for ID: ${userId}`);

		try {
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
