import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { Logger, ConflictException, NotFoundException } from '@nestjs/common';
import { FollowInstructorCommand } from '../../commands/execute-follow-instructor.command';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(FollowInstructorCommand)
export class FollowInstructorHandler extends ApplicationCommandHandler<
	FollowInstructorCommand,
	{ message: string }
> {
	private readonly logger = new Logger(FollowInstructorHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		eventBus: EventBus,
		private readonly translationService: AppTranslationService,
	) {
		super(unitOfWork, eventBus);
	}

	async action(command: FollowInstructorCommand): Promise<{ message: string }> {
		const { queryRunnerId, instructorId, userId, lang } = command;

		this.logger.log(`User ${userId} attempting to follow instructor ${instructorId}`);

		const instructorsRepo = this.unitOfWork.getInstructorsRepository(queryRunnerId);
		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		const instructor = await instructorsRepo.findInstructorWithFollowers(instructorId, manager);
		if (!instructor) {
			this.logger.warn(`Instructor ${instructorId} not found`);
			throw new NotFoundException('Resource not found');
		}

		const user = await instructorsRepo.findUserById(userId, manager);
		if (!user) {
			this.logger.warn(`User ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		const isAlreadyFollowing = await instructorsRepo.isUserFollowingInstructor(
			instructorId,
			userId,
			manager,
		);
		if (isAlreadyFollowing) {
			throw new ConflictException('Conflict');
		}

		await instructorsRepo.addFollowerToInstructor(instructorId, userId, manager);
		await instructorsRepo.incrementFollowersCount(instructorId);

		this.logger.log(`User ${userId} successfully followed instructor ${instructorId}`);

		const message = await this.translationService.translate('instructors.followSuccess', {
			lang,
		});
		return { message };
	}
}
