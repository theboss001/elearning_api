import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { UnfollowInstructorCommand } from '../../commands/execute-unfollow-instructor.command';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UnfollowInstructorCommand)
export class UnfollowInstructorHandler extends ApplicationCommandHandler<
	UnfollowInstructorCommand,
	{ message: string }
> {
	private readonly logger = new Logger(UnfollowInstructorHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		eventBus: EventBus,
		private readonly translationService: AppTranslationService,
	) {
		super(unitOfWork, eventBus);
	}

	async action(command: UnfollowInstructorCommand): Promise<{ message: string }> {
		const { queryRunnerId, instructorId, userId, lang } = command;

		this.logger.log(`User ${userId} attempting to unfollow instructor ${instructorId}`);

		const instructorsRepo = this.unitOfWork.getInstructorsRepository(queryRunnerId);
		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		const instructor = await instructorsRepo.findInstructorWithFollowers(instructorId, manager);
		if (!instructor) {
			this.logger.warn(`Instructor ${instructorId} not found`);
			throw new NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
			);
		}

		const user = await instructorsRepo.findUserById(userId, manager);
		if (!user) {
			this.logger.warn(`User ${userId} not found`);
			throw new NotFoundException(`User with ID ${userId} does not exist`);
		}

		const isFollowing = await instructorsRepo.isUserFollowingInstructor(
			instructorId,
			userId,
			manager,
		);
		if (!isFollowing) {
			throw new BadRequestException('User is not following this instructor');
		}

		await instructorsRepo.removeFollowerFromInstructor(instructorId, userId, manager);
		await instructorsRepo.decrementFollowersCount(instructorId);

		this.logger.log(`User ${userId} successfully unfollowed instructor ${instructorId}`);

		const message = await this.translationService.translate('instructors.unfollowSuccess', {
			lang,
		});
		return { message };
	}
}
