import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateUserCommand } from '../../commands/create-user.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { UserEntity } from '@entities/user.entity';
import { RoleName } from '@entities/role.entity';
import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { UserRegistrationEvent } from '@modules/users/events';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand, UserEntity> {
	private readonly logger = new Logger(CreateUserHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
		private readonly eventBus: EventBus,
	) {}

	async execute(command: CreateUserCommand): Promise<UserEntity> {
		const { userData, lang } = command;

		this.logger.log(`Creating user with email: ${userData.user.email}`);

		try {
			return await this.unitOfWork.executeInTransaction(async () => {
				const existingUser = await this.userRepository.findByEmail(userData.user.email);
				if (existingUser) {
					this.logger.warn(`User with email ${userData.user.email} already exists`);
					this.exceptionService.ConflictException(
						'common.user.alreadyExists',
						`User with email ${userData.user.email} already exists`,
						lang,
					);
				}

				if (userData.user.userName) {
					const existingByUsername = await this.userRepository.findByUserName(
						userData.user.userName,
					);
					if (existingByUsername) {
						this.logger.warn(
							`User with username ${userData.user.userName} already exists`,
						);
						this.exceptionService.ConflictException(
							'common.user.usernameAlreadyExists',
							`User with username ${userData.user.userName} already exists`,
							lang,
						);
					}
				}

				const user = await this.userRepository.create(userData.user);

				await this.userRepository.assignRoles(user.id, [RoleName.STUDENT]);

				if (userData.profile) {
					await this.userRepository.updateProfile(user.id, userData.profile);
				}

				if (userData.subscription) {
					await this.userRepository.updateSubscription(
						user.id,
						userData.subscription.subscriptionPlanId || '',
						userData.subscription.subscriptionStatus || SubscriptionStatusEnum.TRIAL,
						userData.subscription.subscriptionStartDate,
						userData.subscription.subscriptionEndDate,
					);
				}

				// Get the user with country relation for the event
				const userWithCountry = await this.userRepository.findById(user.id, {
					relations: ['country'],
				});

				this.logger.log(`User created successfully with ID: ${user.id}`);
				this.eventBus.publish(new UserRegistrationEvent(userWithCountry || user, lang));
				return user;
			});
		} catch (error) {
			this.logger.error(`Error creating user: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error creating user',
				lang,
			);
		}
	}
}
