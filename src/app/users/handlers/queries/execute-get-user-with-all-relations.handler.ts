import { GetUserWithAllRelationsQuery } from '@app/users/queries';
import { UserEntity } from '@entities/user.entity';
import {
	Logger,
	NotFoundException,
	InternalServerErrorException,
	HttpException,
} from '@nestjs/common';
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
				throw new NotFoundException('User not found');
			}

			const userWithRelations = await this.userRepository.getUserWithAllRelations(userId);

			if (!userWithRelations) {
				this.logger.warn(`User with ID ${userId} not found with all relations`);
				throw new NotFoundException('User not found');
			}

			this.logger.log(`Retrieved user with all relations for ID: ${userId}`);
			return userWithRelations;
		} catch (error: unknown) {
			if (error instanceof HttpException) throw error;
			this.logger.error(
				`Error getting user with all relations: ${error instanceof Error ? error.message : String(error)}`,
				error instanceof Error ? error.stack : undefined,
			);
			throw new InternalServerErrorException('Failed to get user with relations');
		}
	}
}
