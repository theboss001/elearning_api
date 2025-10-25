import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetAllUsersQuery } from '../../queries/get-all-users.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetAllUsersQuery)
export class GetAllUsersHandler implements IQueryHandler<GetAllUsersQuery, UserEntity[] | any> {
	private readonly logger = new Logger(GetAllUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetAllUsersQuery): Promise<UserEntity[] | any> {
		const { options, lang } = query;

		this.logger.log('Getting all users');

		if (!options) {
			this.logger.warn(`Missing required parameter: options`);
			await this.exceptionService.BadRequestException('user.optionsRequired', 'Missing required options', lang);
		}

		try {
			const users = (await this.userRepository.findAll(options)) as UserEntity[];
			this.logger.log(`Query success: count=${users.length}`);
			return users ?? [];
		} catch (error) {
			this.logger.error(`Unexpected error in GetAllUsersHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', `Failed to retrieve all users`, lang);
		}
	}
}
