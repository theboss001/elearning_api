import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUsersBySchoolLevelQuery } from '../../queries/get-users-by-school-level.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUsersBySchoolLevelQuery)
export class GetUsersBySchoolLevelHandler implements IQueryHandler<
	GetUsersBySchoolLevelQuery,
	UserEntity[]
> {
	private readonly logger = new Logger(GetUsersBySchoolLevelHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUsersBySchoolLevelQuery): Promise<UserEntity[]> {
		const { schoolLevel, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting users by school level: ${schoolLevel}`);

		try {
			const users = await this.userRepository.findUsersBySchoolLevel(schoolLevel);
			this.logger.log(`Found ${users.length} users with school level ${schoolLevel}`);
			return users;
		} catch (error: any) {
			this.logger.error(`Error getting users by school level: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				`Failed to retrieve users with school level ${schoolLevel}`,
				lang,
			);
		}
	}
}
