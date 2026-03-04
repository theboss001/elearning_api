import { CreateInstructorCommand } from '@app/instructors/commands';
import { UserBecameInstructorEvent } from '@app/instructors/events/cmd/user-became-instructor.event';
import { InstructorOnboardingGateway } from '@app/instructors/services/instructor-onboarding.gateway';
import { CreateUserCommand } from '@app/users';
import { InstructorSignupProfileDto } from '@common/auth/dtos/instructor-signup.dto';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { UserEntity } from '@entities/user.entity';
import { BadRequestException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, CommandBus, EventBus } from '@nestjs/cqrs';
import {
	InstructorSignupCommand,
	InstructorSignupResult,
	UserWithoutPassword,
	InstructorWithoutUser,
} from '../cmd';

@CommandHandler(InstructorSignupCommand)
export class InstructorSignupHandler implements ICommandHandler<
	InstructorSignupCommand,
	InstructorSignupResult
> {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly eventBus: EventBus,
		private readonly onboardingGateway: InstructorOnboardingGateway,
	) {}

	async execute(command: InstructorSignupCommand): Promise<InstructorSignupResult> {
		const { payload, lang } = command;

		if (!payload?.profile) {
			throw new BadRequestException({
				message: 'common.validation.missingProfileData',
				error: 'InvalidInstructorSignupPayload',
			});
		}

		const profile = payload.profile;

		// Existing user: profile.userId set → create instructor only (sync)
		if (profile.userId) {
			return this.registerExistingUserAsInstructor(profile, lang);
		}

		// New user: user payload required → create user then instructor via saga (async)
		if (!payload.user) {
			throw new BadRequestException({
				message: 'common.validation.missingUserData',
				error: 'InvalidInstructorSignupPayload',
			});
		}

		const user = await this.createUser(payload, lang);
		const instructor = await this.createInstructorProfile(user, profile, lang);

		return {
			user: this.sanitizeUser(user),
			instructor: this.sanitizeInstructor(instructor),
		};
	}

	private async registerExistingUserAsInstructor(
		profile: InstructorSignupProfileDto,
		lang?: string,
	): Promise<InstructorSignupResult> {
		const createCommand = new CreateInstructorCommand({
			userId: profile.userId!,
			firstName: profile.firstName,
			lastName: profile.lastName,
			profilePictureUrl: profile.profilePictureUrl,
			expertiseArea: profile.expertiseArea,
			specializations: profile.specializations,
			countryId: profile.countryId,
			educationLevel: profile.educationLevel,
			certifications: profile.certifications,
			experienceYear: profile.experienceYear,
			bio: profile.bio,
			timezone: profile.timezone,
			teachingStyle: profile.teachingStyle,
			contentFormatPreferences: profile.contentFormatPreferences,
			contactEmail: profile.contactEmail,
			website: profile.website,
			socialLinks: profile.socialLinks,
			languageIds: profile.languageIds,
			lang,
		});

		const instructor = await this.commandBus.execute(createCommand);
		const user = instructor.user;

		if (!user) {
			throw new BadRequestException({
				message: 'common.validation.userNotFound',
				error: 'UserNotFound',
			});
		}

		return {
			user: this.sanitizeUser(user),
			instructor: this.sanitizeInstructor(instructor),
		};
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

		const createUserOptions = { sendRegistrationEvent: false };
		const userCommand = new CreateUserCommand({
			userData: { user: signup.user },
			lang,
			options: createUserOptions,
		});

		return this.commandBus.execute(userCommand);
	}

	private async createInstructorProfile(
		user: UserEntity,
		profile: InstructorSignupProfileDto,
		lang?: string,
	): Promise<InstructorProfileEntity> {
		const pending = this.onboardingGateway.createPending(user.id, {
			isNewUser: true,
		});
		this.eventBus.publish(new UserBecameInstructorEvent(user, profile, lang));
		return pending;
	}

	private sanitizeUser(user: UserEntity): UserWithoutPassword {
		const sanitized = { ...user } as UserWithoutPassword & {
			password?: string;
		};
		delete sanitized.password;
		return sanitized as UserWithoutPassword;
	}

	private sanitizeInstructor(instructor: InstructorProfileEntity): InstructorWithoutUser {
		const { user: instructorUser, ...rest } = instructor as InstructorProfileEntity & {
			user?: UserEntity;
		};
		return {
			...(rest as InstructorWithoutUser),
			user: instructorUser ? this.sanitizeUser(instructorUser) : undefined,
		};
	}
}
