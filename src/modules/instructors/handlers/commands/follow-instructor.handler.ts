import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { FollowInstructorCommand } from '../../commands/follow-instructor.command';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@CommandHandler(FollowInstructorCommand)
export class FollowInstructorHandler implements ICommandHandler<FollowInstructorCommand> {
	private readonly logger = new Logger(FollowInstructorHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly translationService: AppTranslationService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: FollowInstructorCommand): Promise<{ message: string }> {
		const { instructorId, userId, lang } = command;

		this.logger.log(`User ${userId} attempting to follow instructor ${instructorId}`);

		return await this.unitOfWork.executeInTransaction(async manager => {
			// Validate instructor exists
			const instructor =
				await this.instructorsRepository.findInstructorWithFollowers(
					instructorId,
					manager,
				);

			if (!instructor) {
				this.logger.warn(`Instructor ${instructorId} not found`);
				await this.exceptionService.NotFoundException(
					InstructorTranslationKeys[
						InstructorErrorCodes.INSTRUCTOR_NOT_FOUND
					],
					undefined,
					lang,
				);
			}

			// Validate user exists
			const user = await this.instructorsRepository.findUserById(userId, manager);
			if (!user) {
				this.logger.warn(`User ${userId} not found`);
				await this.exceptionService.NotFoundException(
					'user.notFound',
					`User with ID ${userId} does not exist`,
					lang,
				);
			}

			// Check if user is already following this instructor
			const isAlreadyFollowing =
				await this.instructorsRepository.isUserFollowingInstructor(
					instructorId,
					userId,
					manager,
				);

			if (isAlreadyFollowing) {
				this.logger.warn(
					`User ${userId} is already following instructor ${instructorId}`,
				);
				await this.exceptionService.ConflictException(
					'instructors.alreadyFollowing',
					`User is already following this instructor`,
					lang,
				);
			}

			// Add user to instructor's followers
			await this.instructorsRepository.addFollowerToInstructor(
				instructorId,
				userId,
				manager,
			);

			// Increment followers count
			await this.instructorsRepository.incrementFollowersCount(instructorId);

			this.logger.log(
				`User ${userId} successfully followed instructor ${instructorId}`,
			);

			const message = await this.translationService.translate(
				'instructors.followSuccess',
				{ lang },
			);

			return {
				message,
			};
		});
	}
}
