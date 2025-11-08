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
import { InstructorEntity } from '@entities/instructor.entity';

@CommandHandler(InstructorSignupCommand)
export class InstructorSignupHandler
	implements ICommandHandler<InstructorSignupCommand, InstructorSignupResult>
{
	constructor(private readonly commandBus: CommandBus) {}

	async execute(command: InstructorSignupCommand): Promise<InstructorSignupResult> {
		const { payload, lang } = command;

		const user = await this.createUser(payload, lang);
		const instructor = await this.createInstructor(user, payload, lang);

		return {
			user: this.sanitizeUser(user),
			instructor: this.sanitizeInstructor(instructor),
		};
	}

	private async createUser(
		signup: InstructorSignupCommand['payload'],
		lang?: string,
	): Promise<UserEntity> {
		const userCommand = new CreateUserCommand(
			{
				user: signup.user,
			},
			lang,
		);

		return this.commandBus.execute(userCommand);
	}

	private async createInstructor(
		user: UserEntity,
		signup: InstructorSignupCommand['payload'],
		lang?: string,
	): Promise<InstructorEntity> {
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

	private sanitizeInstructor(instructor: InstructorEntity): SanitizedInstructor {
		const sanitized = { ...instructor } as SanitizedInstructor & {
			password?: string;
			user?: UserEntity;
		};
		delete sanitized.password;
		const instructorUser = sanitized.user;
		return {
			...sanitized,
			user: instructorUser ? this.sanitizeUser(instructorUser) : undefined,
		} as SanitizedInstructor;
	}
}
