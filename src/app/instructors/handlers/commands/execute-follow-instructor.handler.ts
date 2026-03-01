import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { FollowInstructorCommand } from '../../commands/execute-follow-instructor.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { AppProvidersTokens } from '@utils/app-constants';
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
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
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
			this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
				undefined,
				lang,
			);
		}

		const user = await instructorsRepo.findUserById(userId, manager);
		if (!user) {
			this.logger.warn(`User ${userId} not found`);
			this.exceptionService.NotFoundException(
				'user.notFound',
				`User with ID ${userId} does not exist`,
				lang,
			);
		}

		const isAlreadyFollowing = await instructorsRepo.isUserFollowingInstructor(
			instructorId,
			userId,
			manager,
		);
		if (isAlreadyFollowing) {
			this.exceptionService.ConflictException(
				'instructors.alreadyFollowing',
				'User is already following this instructor',
				lang,
			);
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
