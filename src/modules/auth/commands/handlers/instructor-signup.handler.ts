import { BadRequestException } from '@nestjs/common';
import { CommandBus, CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import {
	InstructorSignupCommand,
	InstructorSignupResult,
	SanitizedInstructor,
	SanitizedUser,
} from '../cmd/instructor-signup.command';
import { CreateUserCommand } from '@modules/users/commands/create-user.command';
import { UserEntity } from '@entities/user.entity';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { InstructorSignupProfileDto } from '@modules/auth/dtos/instructor-signup.dto';
import { UserBecameInstructorEvent } from '@modules/instructors/events/cmd/user-became-instructor.event';
import { InstructorOnboardingGateway } from '@modules/instructors/services/instructor-onboarding.gateway';

@CommandHandler(InstructorSignupCommand)
export class InstructorSignupHandler
	implements ICommandHandler<InstructorSignupCommand, InstructorSignupResult>
{
	constructor(
		private readonly commandBus: CommandBus,
		private readonly eventBus: EventBus,
		private readonly onboardingGateway: InstructorOnboardingGateway,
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

		const user = await this.createUser(payload, lang);
		const instructor = await this.createInstructorProfile(user, payload.profile, lang);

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
		const userCommand = new CreateUserCommand({ user: signup.user }, lang, createUserOptions);

		return this.commandBus.execute(userCommand);
	}

	private async createInstructorProfile(
		user: UserEntity,
		profile: InstructorSignupProfileDto,
		lang?: string,
	): Promise<InstructorProfileEntity> {
		const pending = this.onboardingGateway.createPending(user.id, { isNewUser: true });
		this.eventBus.publish(new UserBecameInstructorEvent(user, profile, lang));
		return pending;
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
