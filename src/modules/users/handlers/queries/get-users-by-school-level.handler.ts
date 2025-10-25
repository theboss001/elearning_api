import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUsersBySchoolLevelQuery } from '../../queries/get-users-by-school-level.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersBySchoolLevelQuery)
export class GetUsersBySchoolLevelHandler implements IQueryHandler<GetUsersBySchoolLevelQuery, UserEntity[]> {
	private readonly logger = new Logger(GetUsersBySchoolLevelHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUsersBySchoolLevelQuery): Promise<UserEntity[]> {
		const { schoolLevel, lang } = query;

		this.logger.log(`Getting users by school level: ${schoolLevel}`);

		try {
			const users = await this.userRepository.findUsersBySchoolLevel(schoolLevel);

			if (Array.isArray(users) && users.length === 0) {
				this.logger.warn('No users found');
				await this.exceptionService.NotFoundException('user.notFoundUsers', 'No users found', lang);
			}
			this.logger.log(`Found ${users.length} users with school level ${schoolLevel}`);
			return users;
		} catch (error) {
			this.logger.error(`Error getting users by school level: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to retrieve users with school level ${schoolLevel}`,
				lang,
			);
		}
	}
}
