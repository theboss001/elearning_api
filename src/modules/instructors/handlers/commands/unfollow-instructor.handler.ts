import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UnfollowInstructorCommand } from '../../commands/unfollow-instructor.command';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppTranslationService } from '@services/i18n/app-translation.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@CommandHandler(UnfollowInstructorCommand)
export class UnfollowInstructorHandler implements ICommandHandler<UnfollowInstructorCommand> {
	private readonly logger = new Logger(UnfollowInstructorHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly translationService: AppTranslationService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UnfollowInstructorCommand): Promise<{ message: string }> {
		const { instructorId, userId, lang } = command;

		this.logger.log(`User ${userId} attempting to unfollow instructor ${instructorId}`);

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

			// Check if user is actually following this instructor
			const isFollowing =
				await this.instructorsRepository.isUserFollowingInstructor(
					instructorId,
					userId,
					manager,
				);

			if (!isFollowing) {
				this.logger.warn(
					`User ${userId} is not following instructor ${instructorId}`,
				);
				await this.exceptionService.BadRequestException(
					'instructors.notFollowing',
					`User is not following this instructor`,
					lang,
				);
			}

			// Remove user from instructor's followers
			await this.instructorsRepository.removeFollowerFromInstructor(
				instructorId,
				userId,
				manager,
			);

			// Decrement followers count
			await this.instructorsRepository.decrementFollowersCount(instructorId);

			this.logger.log(
				`User ${userId} successfully unfollowed instructor ${instructorId}`,
			);

			const message = await this.translationService.translate(
				'instructors.unfollowSuccess',
				{ lang },
			);

			return {
				message,
			};
		});
	}
}
