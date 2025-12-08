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
import { CountriesRepository } from '@repositories/countries-repository';
import { AppJwtService } from '@config/app-jwt';

export interface CreatedUserWithTokens extends UserEntity {
	accessToken: string;
	refreshToken: string;
}
@CommandHandler(CreateUserCommand)
export class CreateUserHandler
	implements ICommandHandler<CreateUserCommand, CreatedUserWithTokens>
{
	private readonly logger = new Logger(CreateUserHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly countriesRepository: CountriesRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
		private readonly eventBus: EventBus,
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
	) {}

	async execute(command: CreateUserCommand): Promise<CreatedUserWithTokens> {
		const { userData, lang, options } = command;

		this.logger.log(`Creating user with email: ${userData.user.email}`);

		try {
			return await this.unitOfWork.executeInTransaction(async manager => {
				const transactionalUserRepository = this.userRepository.withManager(manager);
				const transactionalCountriesRepository =
					this.countriesRepository.withManager(manager);

				const countryId = userData.user.countryId;

				if (countryId) {
					const country = await transactionalCountriesRepository.findById(countryId);

					if (!country) {
						this.logger.warn(`Country ${countryId} not found while creating user`);
						this.exceptionService.NotFoundException(
							'common.countries.notFound',
							`Country with ID ${countryId} does not exist`,
							lang,
						);
					}
				} else {
					this.logger.warn('User creation attempted without countryId');
					this.exceptionService.BadRequestException(
						'common.validation.countryIdRequired',
						'countryId is required to create a user',
						lang,
					);
				}

				const existingUser = await transactionalUserRepository.findByEmail(
					userData.user.email,
				);
				if (existingUser) {
					this.logger.warn(`User with email ${userData.user.email} already exists`);
					this.exceptionService.ConflictException(
						'common.user.alreadyExists',
						`User with email ${userData.user.email} already exists`,
						lang,
					);
				}

				if (userData.user.userName) {
					const existingByUsername = await transactionalUserRepository.findByUserName(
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

				const user = await transactionalUserRepository.create(userData.user);

				await transactionalUserRepository.assignRoles(user.id, [RoleName.STUDENT]);

				if (userData.profile) {
					await transactionalUserRepository.updateProfile(user.id, userData.profile);
				}

				if (userData.subscription) {
					await transactionalUserRepository.updateSubscription(
						user.id,
						userData.subscription.subscriptionPlanId || '',
						userData.subscription.subscriptionStatus || SubscriptionStatusEnum.TRIAL,
						userData.subscription.subscriptionStartDate,
						userData.subscription.subscriptionEndDate,
					);
				}

				// Get the user with country relation for the event
				const userWithCountry = await transactionalUserRepository.findById(user.id, {
					relations: ['country'],
				});

				//generate JWT token and refresh token
				const payload = { sub: user.id, email: user.email, role: RoleName.STUDENT };
				const accessToken = await this.jwtService.generateAccessToken(payload);
				const refreshToken = await this.jwtService.generateRefreshToken(payload);

				this.logger.log(`User created successfully with ID: ${user.id}`);

				if (options?.sendRegistrationEvent !== false) {
					this.eventBus.publish(new UserRegistrationEvent(userWithCountry || user, lang));
				}

				const resultUser = userWithCountry || user;

				(resultUser as CreatedUserWithTokens).accessToken = accessToken;
				(resultUser as CreatedUserWithTokens).refreshToken = refreshToken;
				return resultUser as CreatedUserWithTokens;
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
