import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InstructorLogInCommand } from '../cmd/instructor-login.command';
import {
	LoginErrorResponse,
	LoginResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/auth';
import { IInstructor, IUser } from '@interfaces/IEntities';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppJwtService } from '@config/app-jwt';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { InstructorStatusEnum, InstructorVerificationStatusEnum } from '@enums/entities-enums';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { UserEntity } from '@entities/user.entity';
import { RoleName } from '@entities/role.entity';

@CommandHandler(InstructorLogInCommand)
export class InstructorLogInHandler
	implements ICommandHandler<InstructorLogInCommand, LoginResponse<IInstructor>>
{
	private readonly logger = new Logger(InstructorLogInHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		private readonly translationService: AppTranslationService,
	) {}

	async execute(
		command: InstructorLogInCommand,
	): Promise<LoginResponse<IInstructor> | LoginErrorResponse | PasswordValidationErrorResponse> {
		const { email, password, lang } = command;

		this.logger.log(`Authenticating instructor`);

		try {
			const instructorProfile = await this.instructorsRepository.findByEmailOrContactEmail(
				email,
				{
					loadRelations: true,
				},
			);

			const user = instructorProfile?.user;

			if (!user || !instructorProfile) {
				this.logger.warn(`Instructor account with identifier ${email} not found`);
				return {
					message: await this.translationService.translate(
						'common.instructors.notFound',
						{
							lang,
							args: { email },
						},
					),
					statusCode: 404,
				};
			}

			if (!user.roles?.some(role => role.name === RoleName.INSTRUCTOR)) {
				return {
					message: await this.translationService.translate(
						'common.instructors.notFound',
						{ lang, args: { email } },
					),
					statusCode: 404,
				};
			}

			const isPasswordValid = await user.comparePassword(password);
			if (!isPasswordValid) {
				this.logger.warn(`Invalid instructor credentials provided`);
				return {
					message: await this.translationService.translate('common.user.badCredentials', {
						lang,
						args: { email },
					}),
					statusCode: 401,
				};
			}

			if (instructorProfile.status !== InstructorStatusEnum.ACTIVE) {
				const messageKey =
					instructorProfile.status === InstructorStatusEnum.BANNED
						? 'common.instructors.banned'
						: 'common.instructors.notFound';
				return {
					message: await this.translationService.translate(messageKey, {
						lang,
						args: { instructorCode: instructorProfile.instructorCode ?? '' },
					}),
					statusCode: 403,
				};
			}

			if (
				instructorProfile.verificationStatus !== InstructorVerificationStatusEnum.VERIFIED
			) {
				return {
					message: await this.translationService.translate(
						'common.instructors.notVerified',
						{
							lang,
							args: { instructorCode: instructorProfile.instructorCode ?? '' },
						},
					),
					statusCode: 403,
				};
			}

			const sanitizedInstructor = this.sanitizeInstructor(instructorProfile, user);

			const tokenPayload = {
				sub: { id: user.id },
				email: user.email,
				entityType: 'Instructor',
			};

			const accessToken = await this.jwtService.generateAccessToken(tokenPayload);
			const refreshToken = await this.jwtService.generateRefreshToken(tokenPayload);

			return {
				accessToken: {
					token: accessToken,
					expiresIn: this.jwtService.accessTokenExpiresIn,
				},
				refreshToken: {
					token: refreshToken,
					expiresIn: this.jwtService.refreshTokenExpiresIn,
				},
				user: sanitizedInstructor,
			};
		} catch (error) {
			if (error?.status) {
				throw error;
			}

			this.logger.error(`Instructor authentication failed: ${error.message}`, error.stack);
			this.exceptionsService.UnauthorizedException(
				'common.user.badCredentials',
				'Authentication failed',
				lang,
			);
		}
	}

	private sanitizeInstructor(instructor: InstructorProfileEntity, user: UserEntity): IInstructor {
		const sanitizedUser = { ...(user as Partial<UserEntity>) };
		delete sanitizedUser.password;
		const instructorCopy = { ...(instructor as Partial<InstructorProfileEntity>) };
		delete instructorCopy.user;
		return {
			...(instructorCopy as IInstructor),
			user: sanitizedUser as IUser,
		};
	}
}
