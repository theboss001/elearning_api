import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InstructorLogInCommand } from '../cmd/instructor-login.command';
import {
	LoginErrorResponse,
	LoginResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/auth';
import { IInstructor } from '@interfaces/IEntities';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppJwtService } from '@config/app-jwt';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { InstructorStatusEnum, InstructorVerificationStatusEnum } from '@enums/entities-enums';
import { InstructorEntity } from '@entities/instructor.entity';
import { UserEntity } from '@entities/user.entity';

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
			const instructor = await this.instructorsRepository.findByEmailOrContactEmail(email, {
				loadRelations: true,
			});

			if (!instructor) {
				this.logger.warn(`Instructor with email ${email} not found`);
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

			const isPasswordValid = await instructor.comparePassword(password);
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

			if (instructor.status !== InstructorStatusEnum.ACTIVE) {
				const messageKey =
					instructor.status === InstructorStatusEnum.BANNED
						? 'common.instructors.banned'
						: 'common.instructors.notFound';
				return {
					message: await this.translationService.translate(messageKey, {
						lang,
						args: { instructorCode: instructor.instructorCode ?? '' },
					}),
					statusCode: 403,
				};
			}

			if (instructor.verificationStatus !== InstructorVerificationStatusEnum.VERIFIED) {
				return {
					message: await this.translationService.translate(
						'common.instructors.notVerified',
						{
							lang,
							args: { instructorCode: instructor.instructorCode ?? '' },
						},
					),
					statusCode: 403,
				};
			}

			const sanitizedInstructor = this.sanitizeInstructor(instructor);

			const tokenPayload = {
				sub: sanitizedInstructor,
				email: instructor.contactEmail || instructor.user?.email,
				entityType: instructor.getSubjectType(),
			};

			const accessToken = await this.jwtService.generateAccessToken(tokenPayload);

			return {
				accessToken,
				refreshToken: null,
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

	private sanitizeInstructor(instructor: InstructorEntity): IInstructor {
		const instructorCopy: Partial<InstructorEntity> = {
			...instructor,
		};

		if (instructorCopy.user) {
			const userCopy: Partial<UserEntity> = { ...instructorCopy.user };
			userCopy.password = undefined;
			instructorCopy.user = undefined;
		}

		instructorCopy.password = '' as unknown as string;
		return instructorCopy as unknown as IInstructor;
	}
}
