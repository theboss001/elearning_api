import { CreateUserCommand } from '@app/users/commands';
import { UserRegistrationEvent } from '@app/users/events';
import { AppJwtService } from '@common/config';
import { RoleName } from '@entities/role.entity';
import { UserEntity } from '@entities/user.entity';
import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Logger, Inject } from '@nestjs/common';
import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { AppProvidersTokens } from '@utils/app-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

export interface CreatedUserWithTokens extends UserEntity {
	accessToken: string;
	refreshToken: string;
}

@CommandHandler(CreateUserCommand)
export class CreateUserHandler extends ApplicationCommandHandler<
	CreateUserCommand,
	CreatedUserWithTokens
> {
	private readonly logger = new Logger(CreateUserHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		eventBus: EventBus,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
	) {
		super(unitOfWork, eventBus);
	}

	async action(command: CreateUserCommand): Promise<CreatedUserWithTokens> {
		const { queryRunnerId, userData, lang, options } = command;

		this.logger.log(`Creating user with email: ${userData.user.email}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
		const countriesRepo = this.unitOfWork.getCountriesRepository(queryRunnerId);

		const countryId = userData.user.countryId;
		if (countryId) {
			const country = await countriesRepo.findById(countryId);
			if (!country) {
				this.logger.warn(`Country ${countryId} not found while creating user`);
				this.exceptionService.NotFoundException(
					'common.countries.notFound',
					`Country with ID ${countryId} does not exist`,
					lang,
				);
			}
		} else {
			this.exceptionService.BadRequestException(
				'common.validation.countryIdRequired',
				'countryId is required to create a user',
				lang,
			);
		}

		const existingUser = await userRepo.findByEmail(userData.user.email);
		if (existingUser) {
			this.exceptionService.ConflictException(
				'common.user.alreadyExists',
				`User with email ${userData.user.email} already exists`,
				lang,
			);
		}

		if (userData.user.userName) {
			const existingByUsername = await userRepo.findByUserName(userData.user.userName);
			if (existingByUsername) {
				this.exceptionService.ConflictException(
					'common.user.usernameAlreadyExists',
					`User with username ${userData.user.userName} already exists`,
					lang,
				);
			}
		}

		const user = await userRepo.create(userData.user);
		await userRepo.assignRoles(user.id, [RoleName.STUDENT]);

		if (userData.profile) {
			await userRepo.updateProfile(user.id, userData.profile);
		}

		if (userData.subscription) {
			await userRepo.updateSubscription(
				user.id,
				userData.subscription.subscriptionPlanId || '',
				userData.subscription.subscriptionStatus || SubscriptionStatusEnum.TRIAL,
				userData.subscription.subscriptionStartDate,
				userData.subscription.subscriptionEndDate,
			);
		}

		const userWithCountry = await userRepo.findById(user.id, { relations: ['country'] });
		const payload = { sub: user.id, email: user.email, role: RoleName.STUDENT };
		const accessToken = await this.jwtService.generateAccessToken(payload);
		const refreshToken = await this.jwtService.generateRefreshToken(payload);

		this.logger.log(`User created successfully with ID: ${user.id}`);

		if (options?.sendRegistrationEvent !== false) {
			this.event.publish(new UserRegistrationEvent(userWithCountry || user, lang));
		}

		const resultUser = (userWithCountry || user) as CreatedUserWithTokens;
		resultUser.accessToken = accessToken;
		resultUser.refreshToken = refreshToken;
		return resultUser;
	}
}
