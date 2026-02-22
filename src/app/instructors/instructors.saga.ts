import { Injectable, Logger } from '@nestjs/common';
import { ICommand, Saga } from '@nestjs/cqrs';
import { Observable, EMPTY, of, from } from 'rxjs';
import { filter, mergeMap, tap, catchError } from 'rxjs/operators';
import { UserBecameInstructorEvent } from './events/cmd/user-became-instructor.event';
import { CreateInstructorCommand } from './commands/create-instructor.command';
import { InstructorProfileCreatedEvent } from './events/cmd/instructor-profile-created.event';
import { InstructorProfileCreationFailedEvent } from './events/cmd/instructor-profile-creation-failed.event';
import { InstructorOnboardingGateway } from './services/instructor-onboarding.gateway';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';

@Injectable()
export class InstructorsSaga {
	private readonly logger = new Logger(InstructorsSaga.name);

	constructor(
		private readonly onboardingGateway: InstructorOnboardingGateway,
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
	) {}

	@Saga()
	userBecameInstructor = (events$: Observable<unknown>): Observable<ICommand> =>
		events$.pipe(
			filter(
				(event): event is UserBecameInstructorEvent =>
					event instanceof UserBecameInstructorEvent,
			),
			mergeMap(event => {
				const { user, profile, lang } = event;

				this.logger.log(
					`User ${user.id} became instructor, dispatching CreateInstructorCommand`,
				);

				return of(
					new CreateInstructorCommand(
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
					),
				).pipe(
					tap(() =>
						this.logger.debug(`CreateInstructorCommand enqueued for user ${user.id}`),
					),
					catchError(error => {
						this.logger.error(
							`Failed to dispatch CreateInstructorCommand for user ${user.id}: ${error.message}`,
							error.stack,
						);
						this.onboardingGateway.reject(user.id, error as Error);
						return EMPTY;
					}),
				);
			}),
		);

	@Saga()
	instructorProfileCreated = (events$: Observable<unknown>): Observable<ICommand> =>
		events$.pipe(
			filter(
				(event): event is InstructorProfileCreatedEvent =>
					event instanceof InstructorProfileCreatedEvent,
			),
			tap(event => {
				this.logger.log(`Instructor profile created for user ${event.userId}`);
				this.onboardingGateway.resolve(event.userId, event.instructor);
			}),
			mergeMap(() => EMPTY),
		);

	@Saga()
	instructorProfileCreationFailed = (events$: Observable<unknown>): Observable<ICommand> =>
		events$.pipe(
			filter(
				(event): event is InstructorProfileCreationFailedEvent =>
					event instanceof InstructorProfileCreationFailedEvent,
			),
			mergeMap(event => {
				this.logger.error(
					`Instructor profile creation failed for user ${event.userId}: ${event.reason}`,
				);

				const metadata = this.onboardingGateway.getMetadata(event.userId);
				const isNewUser =
					!!metadata &&
					typeof metadata === 'object' &&
					'isNewUser' in metadata &&
					Boolean((metadata as { isNewUser?: unknown }).isNewUser);
				this.onboardingGateway.reject(
					event.userId,
					new Error(event.reason || 'common.instructors.creationFailed'),
				);

				if (isNewUser) {
					return from(this.rollbackNewUser(event.userId)).pipe(
						catchError(error => {
							this.logger.error(
								`Failed to rollback user ${event.userId} after instructor creation failure: ${error.message}`,
								error.stack,
							);
							return EMPTY;
						}),
						mergeMap(() => EMPTY),
					);
				}

				return EMPTY;
			}),
		);

	private async rollbackNewUser(userId: string): Promise<void> {
		await this.unitOfWork.executeInTransaction(async manager => {
			const transactionalUserRepository = this.userRepository.withManager(manager);
			const user = await transactionalUserRepository.findById(userId);

			if (!user) {
				this.logger.warn(
					`Cannot rollback user ${userId}; user not found during compensation`,
				);
				return;
			}

			await transactionalUserRepository.softDeleteById(userId);
			this.logger.log(`Rolled back user ${userId} after instructor creation failure`);
		});
	}
}
