import { ICommandHandler, CommandHandler, EventBus } from '@nestjs/cqrs';
import { UserLogInCommand } from '../cmd/user-login.command';
import {
	LoginResponse,
	LoginErrorResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/auth';
import { IUser } from '@interfaces/index';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { Inject, Logger } from '@nestjs/common';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { AppJwtService } from '@config/app-jwt';
import { UserLogInEvent } from '../../events';

@CommandHandler(UserLogInCommand)
export class UserLogInHandler implements ICommandHandler<UserLogInCommand, LoginResponse<IUser>> {
	private readonly logger: Logger = new Logger(UserLogInHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		private readonly translationService: AppTranslationService,
		private readonly eventBus: EventBus,
	) {}

	async execute(
		command: UserLogInCommand,
	): Promise<LoginResponse<IUser> | LoginErrorResponse | PasswordValidationErrorResponse> {
		const { email, lang, metadata } = command;

		this.logger.log(`Authenticating a user`);

		try {
			const user = await this.userRepository.findByEmail(email, true, ['roles', 'country']);

			if (!user) {
				this.logger.warn(`User does not exist!`);

				return {
					message: await this.translationService.translate('common.user.notFound', {
						lang,
						args: { email },
					}),
					statusCode: 404,
				};
			}

			const isPasswordValid = await user.comparePassword(command.password);
			if (!isPasswordValid) {
				this.logger.warn(`Invalid password passed.`);
				return {
					message: await this.translationService.translate('common.user.badCredentials', {
						lang,
						args: { email },
					}),
					statusCode: 401,
				};
			}

			const payload = {
				sub: {
					userId: user.id,
					email: user.email,
					userName: user.userName,
					roles: user.roles,
					permissions: user.roles.map(role => role.permissions).flat(),
				},
				email: user.email,
				entityType: user.getSubjectType(),
			};

			const token = await this.jwtService.generateAccessToken(payload);
			const expiresIn = this.jwtService.accessTokenExpiresIn;

			const refreshToken = await this.jwtService.generateRefreshToken(payload);
			const refreshExpiresIn = this.jwtService.refreshTokenExpiresIn;

			user.refreshToken = refreshToken;
			user.lastRefreshTokenIssuedAt = new Date();

			this.logger.log(`Updating user's refresh token in the database.`);
			await this.userRepository.updateRefreshToken(user.id, user.refreshToken);

			this.logger.log(`User authenticated successfully.`);

			this.logger.log(`publishing logged in user with ID ${user.id}`);

			this.eventBus.publish(
				new UserLogInEvent(
					user,
					lang,
					metadata?.ipAddress,
					metadata?.userAgent,
					metadata?.deviceId,
				),
			);

			const userResponse = { ...user };
			delete userResponse.password;

			return {
				accessToken: {
					token,
					expiresIn,
				},
				refreshToken: {
					token: refreshToken,
					expiresIn: refreshExpiresIn,
				},
				user: userResponse as unknown as IUser,
			};
		} catch (error) {
			if (error.status) {
				throw error;
			}

			this.logger.error(`Authentication failed: ${error.message}`, error.stack);
			this.exceptionsService.UnauthorizedException(
				'common.user.badCredentials',
				'Authentication failed',
				lang,
			);
		}
	}
}
