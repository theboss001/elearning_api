import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { CreateRefreshTokenCommand, CreateRefreshTokenResponse } from '../cmd';
import { Logger, Inject } from '@nestjs/common';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { AppJwtService } from '@config/app-jwt';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(CreateRefreshTokenCommand)
export class CreateRefreshTokenHandler
	implements ICommandHandler<CreateRefreshTokenCommand, CreateRefreshTokenResponse>
{
	private readonly logger: Logger = new Logger(CreateRefreshTokenCommand.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
	) {}

	async execute(command: CreateRefreshTokenCommand): Promise<CreateRefreshTokenResponse> {
		this.logger.log(`Executing CreateRefreshTokenCommand for token: ${command.tokenToRefresh}`);

		const { tokenToRefresh } = command;

		try {
			this.logger.log(`Validating provided refresh token.`);
			const validatedPayload = this.jwtService.validateRefreshToken(tokenToRefresh);

			if (!validatedPayload) {
				this.logger.error('Invalid refresh token provided');
				throw this.exceptionsService.UnauthorizedException(
					'Invalid refresh token provided',
				);
			}

			this.logger.log(`Generating new refresh token and access token.`);
			return this.generateRefreshToken(tokenToRefresh);
		} catch (error) {
			if (error.name === 'TokenExpiredError') {
				this.logger.error('Refresh token has expired');

				return this.generateRefreshToken(tokenToRefresh);
			}

			throw this.exceptionsService.UnauthorizedException(
				'Failed to generate new refresh token',
				error,
			);
		}
	}

	public async decodeToken<T>(token: string): Promise<T> {
		return this.jwtService.decodeToken<T>(token, { complete: true });
	}

	public async generateRefreshToken(token: string): Promise<CreateRefreshTokenResponse> {
		const { payload } = await this.decodeToken<Record<string, any>>(token);

		console.log('Decoded Token Payload:', payload); // --- IGNORE ---

		if (!payload || Object.keys(payload).length === 0) {
			this.logger.error('Invalid payload for refresh token generation');
			throw this.exceptionsService.UnauthorizedException(
				'Invalid payload for refresh token generation',
			);
		}

		if (!payload.sub) {
			this.logger.error('Payload missing subject (sub) claim');
			throw this.exceptionsService.UnauthorizedException(
				'Payload missing subject (sub) claim',
			);
		}

		const sub = payload.sub;

		if (!sub.userId) {
			this.logger.error('Payload subject missing userId');
			throw this.exceptionsService.UnauthorizedException('Payload subject missing userId');
		}

		const userId = sub.userId;

		const user = await this.userRepository.findById(userId, {
			relations: ['roles', 'roles.permissions'],
		});

		if (!user) {
			this.logger.error(`User not found for ID: ${userId}`);
			throw this.exceptionsService.UnauthorizedException('User not found');
		}

		if (!user.isActive) {
			this.logger.error(`User account is inactive for ID: ${userId}`);
			throw this.exceptionsService.UnauthorizedException('User account is inactive');
		}

		if (!user.isValidRefreshToken(token)) {
			this.logger.error(`Invalid or revoked refresh token for user ID: ${userId}`);
			throw this.exceptionsService.UnauthorizedException(`Invalid refresh token ${token}`);
		}

		if (user.isRevokedRefreshToken()) {
			this.logger.error(`Refresh token has been revoked for user ID: ${userId}`);
			// TODO: Log this event for security auditing
			throw this.exceptionsService.UnauthorizedException(
				`Refresh token has been revoked ${token}`,
			);
		}

		const newRefreshToken = await this.jwtService.generateRefreshToken({
			sub: {
				userId: userId,
				email: user.email,
				roles: user.roles,
				permissions: user.roles.map(role => role.permissions).flat(),
			},
		});

		const newAccessToken = await this.jwtService.generateAccessToken({
			sub: {
				userId: userId,
				email: user.email,
				roles: user.roles,
				permissions: user.roles.map(role => role.permissions).flat(),
			},
		});

		user.refreshToken = newRefreshToken;

		await this.unitOfWork.executeInTransaction(async () => {
			this.logger.log(`Updating refresh token for user ID: ${userId}`);
			await this.userRepository.updateRefreshToken(user.id, user.refreshToken);
		});

		this.logger.log(`Refresh token generated successfully for user ID: ${userId}`);

		return {
			accessToken: {
				token: newAccessToken,
				expiresIn: this.jwtService.accessTokenExpiresIn,
			},
			refreshToken: {
				token: newRefreshToken,
				expiresIn: this.jwtService.refreshTokenExpiresIn,
			},
		};
	}
}
