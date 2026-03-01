import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetAllUsersQuery } from '../../queries/get-all-users.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetAllUsersQuery)
export class GetAllUsersHandler implements IQueryHandler<GetAllUsersQuery, UserEntity[] | any> {
	private readonly logger = new Logger(GetAllUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetAllUsersQuery): Promise<UserEntity[]> {
		const { options, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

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
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				`Failed to retrieve all users`,
				lang,
			);
		}
	}
}
