import { BadRequestException } from '@nestjs/common';
import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
	InstructorSignupCommand,
	InstructorSignupResult,
	SanitizedInstructor,
	SanitizedUser,
} from '../cmd/instructor-signup.command';
import { CreateUserCommand } from '@modules/users/commands/create-user.command';
import { CreateInstructorCommand } from '@modules/instructors/commands/create-instructor.command';
import { UserEntity } from '@entities/user.entity';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { UnitOfWorkService } from '@repositories/unit-of-work';

@CommandHandler(InstructorSignupCommand)
export class InstructorSignupHandler
	implements ICommandHandler<InstructorSignupCommand, InstructorSignupResult>
{
	constructor(
		private readonly commandBus: CommandBus,
		private readonly unitOfWork: UnitOfWorkService,
	) {}

	async execute(command: InstructorSignupCommand): Promise<InstructorSignupResult> {
		const { payload, lang } = command;

		if (!payload?.user) {
			throw new BadRequestException({
				message: 'common.validation.missingUserData',
				error: 'InvalidInstructorSignupPayload',
			});
		}

		if (!payload?.profile) {
			throw new BadRequestException({
				message: 'common.validation.missingProfileData',
				error: 'InvalidInstructorSignupPayload',
			});
		}

		return this.unitOfWork.executeInTransaction(async () => {
			const user = await this.createUser(payload, lang);
			const instructor = await this.createInstructor(user, payload, lang);

			return {
				user: this.sanitizeUser(user),
				instructor: this.sanitizeInstructor(instructor),
			};
		});
	}

	private async createUser(
		signup: InstructorSignupCommand['payload'],
		lang?: string,
	): Promise<UserEntity> {
		if (!signup.user) {
			throw new BadRequestException({
				message: 'common.validation.missingUserData',
				error: 'InvalidInstructorSignupPayload',
			});
		}

		const userCommand = new CreateUserCommand({ user: signup.user }, lang);

		return this.commandBus.execute(userCommand);
	}

	private async createInstructor(
		user: UserEntity,
		signup: InstructorSignupCommand['payload'],
		lang?: string,
	): Promise<InstructorProfileEntity> {
		if (!signup.profile) {
			throw new BadRequestException({
				message: 'common.validation.missingProfileData',
				error: 'InvalidInstructorSignupPayload',
			});
		}

		const profile = signup.profile;
		const instructorCommand = new CreateInstructorCommand(
			user.id,
			profile.firstName,
			profile.lastName,
			profile.profilePictureUrl,
			profile.expertiseArea,
			profile.specializations,
			profile.countryId,
			profile.educationLevel,
			profile.certifications,
			profile.experienceYear,
			profile.bio,
			profile.timezone,
			profile.teachingStyle,
			profile.contentFormatPreferences,
			profile.contactEmail,
			profile.website,
			profile.socialLinks,
			profile.languageIds,
			undefined,
			undefined,
			lang,
		);

		return this.commandBus.execute(instructorCommand);
	}

	private sanitizeUser(user: UserEntity): SanitizedUser {
		const sanitized = { ...user } as SanitizedUser & { password?: string };
		delete sanitized.password;
		return sanitized as SanitizedUser;
	}

	private sanitizeInstructor(instructor: InstructorProfileEntity): SanitizedInstructor {
		const { user: instructorUser, ...rest } = instructor as InstructorProfileEntity & {
			user?: UserEntity;
		};
		return {
			...(rest as SanitizedInstructor),
			user: instructorUser ? this.sanitizeUser(instructorUser) : undefined,
		};
	}
}
