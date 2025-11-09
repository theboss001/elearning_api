import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateInstructorCommand } from '../../commands/create-instructor.command';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { RoleEntity, RoleName } from '@entities/role.entity';
import { UserRepository } from '@repositories/user-repository';
import { CountriesRepository } from '@repositories/countries-repository';
import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entities-enums';
import { EntityManager } from 'typeorm';
import { randomBytes } from 'crypto';
import { InstructorProfileCreatedEvent } from '@modules/instructors/events/cmd/instructor-profile-created.event';
import { InstructorProfileCreationFailedEvent } from '@modules/instructors/events/cmd/instructor-profile-creation-failed.event';

@CommandHandler(CreateInstructorCommand)
export class CreateInstructorHandler implements ICommandHandler<CreateInstructorCommand> {
	private readonly logger = new Logger(CreateInstructorHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly userRepository: UserRepository,
		private readonly countriesRepository: CountriesRepository,
		private readonly eventBus: EventBus,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: CreateInstructorCommand): Promise<InstructorProfileEntity> {
		const {
			userId,
			firstName,
			lastName,
			profilePictureUrl,
			expertiseArea,
			specializations,
			countryId,
			educationLevel,
			certifications,
			experienceYear,
			bio,
			timezone,
			teachingStyle,
			contentFormatPreferences,
			contactEmail,
			website,
			socialLinks,
			languageIds,
			availabilityStatus,
			notes,
			lang,
		} = command;

		this.logger.log(`Creating instructor for user: ${userId}`);

		try {
			return await this.unitOfWork.executeInTransaction(async manager => {
				const transactionalInstructorRepository =
					this.instructorsRepository.withManager(manager);
				const transactionalUserRepository = this.userRepository.withManager(manager);
				const transactionalCountriesRepository =
					this.countriesRepository.withManager(manager);

				// Validate that the user exists
				const user = await transactionalUserRepository.findById(userId, {
					relations: ['roles'],
				});
				if (!user) {
					this.logger.warn(`User ${userId} not found`);
					return this.exceptionService.NotFoundException(
						'user.notFound',
						`User with ID ${userId} does not exist`,
						lang,
					) as never;
				}

				// Ensure user has instructor base role
				if (!user.roles?.some(role => role.name === RoleName.INSTRUCTOR)) {
					const instructorRole = await manager.findOne(RoleEntity, {
						where: { name: RoleName.INSTRUCTOR },
					});

					if (!instructorRole) {
						this.logger.error('Instructor base role not found in the system');
						throw new Error('Instructor role not configured');
					}

					await transactionalUserRepository.assignRoles(userId, [RoleName.INSTRUCTOR]);
				}

				// Validate that the country exists
				const country = await transactionalCountriesRepository.findById(countryId);
				if (!country) {
					this.logger.warn(`Country ${countryId} not found`);
					return this.exceptionService.NotFoundException(
						'country.notFound',
						`Country with ID ${countryId} does not exist`,
						lang,
					) as never;
				}

				// Check if user already has an instructor profile
				const existingInstructor = await transactionalInstructorRepository
					.getRepository()
					.createQueryBuilder('instructor')
					.innerJoin('instructor.user', 'user')
					.where('user.id = :userId', { userId })
					.getOne();

				if (existingInstructor) {
					this.logger.warn(`User ${userId} already has an instructor profile`);
					return this.exceptionService.ConflictException(
						InstructorTranslationKeys[InstructorErrorCodes.USER_ALREADY_INSTRUCTOR],
						undefined,
						lang,
					) as never;
				}

				// Generate unique instructor code within transaction
				const instructorCode = await this.generateInstructorCode(manager);

				const normalizeStringArray = (input?: unknown[]): string[] =>
					Array.isArray(input)
						? input
								.map(value =>
									typeof value === 'string'
										? value.trim()
										: typeof value === 'number'
											? value.toString()
											: '',
								)
								.filter(value => value.length > 0)
						: [];

				const normalizedSpecializations = normalizeStringArray(specializations);
				const normalizedCertifications = normalizeStringArray(certifications);
				const normalizedContentPreferences = normalizeStringArray(contentFormatPreferences);
				const normalizedExperienceYear =
					typeof experienceYear === 'number' && Number.isFinite(experienceYear)
						? experienceYear
						: 0;
				const normalizedProfilePictureUrl =
					profilePictureUrl ?? user.profilePictureUrl ?? null;

				// Create instructor entity
				// Note: Authentication is handled through UserEntity, not InstructorProfileEntity
				const instructor = transactionalInstructorRepository.getRepository().create({
					user: { id: userId },
					instructorCode,
					firstName,
					lastName,
					profilePictureUrl: normalizedProfilePictureUrl,
					expertiseArea,
					specializations: normalizedSpecializations,
					countryId,
					educationLevel: educationLevel as InstructorEducationLevelEnum,
					certifications: normalizedCertifications,
					experienceYear: normalizedExperienceYear,
					bio,
					timezone,
					teachingStyle,
					contentFormatPreferences: normalizedContentPreferences,
					contactEmail,
					website,
					socialLinks: socialLinks || {},
					availabilityStatus:
						(availabilityStatus as InstructorAvailabilityStatusEnum) ||
						InstructorAvailabilityStatusEnum.PENDING_VERIFICATION,
					verificationStatus: InstructorVerificationStatusEnum.PENDING,
					status: InstructorStatusEnum.ACTIVE,
					featured: false,
					notes,
					totalCourses: 0,
					publishedCourses: 0,
					draftCourses: 0,
					totalStudents: 0,
					totalReviews: 0,
					averageCourseRating: 0,
					responseRate: 0,
					revenue: 0,
					monthlyEarnings: 0,
					commissionRate: 0.0,
					lifetimeEnrollments: 0,
					avgCourseCompletionRate: 0,
					onboardingCompleted: false,
				});

				const savedInstructor = await transactionalInstructorRepository
					.getRepository()
					.save(instructor);

				// Associate languages if provided
				if (languageIds && languageIds.length > 0) {
					// Validate that all language IDs exist
					const languageRepo = manager.getRepository(SupportedLanguageEntity);
					const existingLanguages = await languageRepo
						.createQueryBuilder('lang')
						.where('lang.id IN (:...languageIds)', {
							languageIds,
						})
						.getMany();

					if (existingLanguages.length !== languageIds.length) {
						const existingIds = existingLanguages.map(l => l.id);
						const invalidIds = languageIds.filter(id => !existingIds.includes(id));
						this.logger.warn(`Invalid language IDs: ${invalidIds.join(', ')}`);
						this.exceptionService.BadRequestException(
							'common.validation.invalidLanguageIds',
							`Invalid language IDs: ${invalidIds.join(', ')}`,
							lang,
						);
					}

					await manager
						.createQueryBuilder()
						.relation(InstructorProfileEntity, 'languages')
						.of(savedInstructor.id)
						.add(languageIds);
				}

				this.logger.log(`Instructor created successfully with code: ${instructorCode}`);

				// Return created instructor with relations
				const createdInstructor = await transactionalInstructorRepository.findById(
					savedInstructor.id,
					{
						relations: ['country', 'languages', 'user'],
					},
				);

				if (!createdInstructor) {
					this.logger.error(
						`Failed to retrieve created instructor ${savedInstructor.id}`,
					);
					throw new Error('Failed to retrieve created instructor');
				}

				this.eventBus.publish(
					new InstructorProfileCreatedEvent(createdInstructor, userId, lang),
				);

				return createdInstructor;
			});
		} catch (error) {
			this.logger.error(`Error creating instructor: ${error.message}`, error.stack);

			// Handle unique constraint violations
			if (error.code === '23505' || error.message?.includes('unique constraint')) {
				if (error.message?.includes('instructorCode')) {
					this.exceptionService.ConflictException(
						InstructorTranslationKeys[
							InstructorErrorCodes.INSTRUCTOR_CODE_ALREADY_EXISTS
						],
						undefined,
						lang,
					);
				}
			}

			this.eventBus.publish(
				new InstructorProfileCreationFailedEvent(userId, error.message, lang),
			);

			// Re-throw other errors
			throw error;
		}
	}

	/**
	 * Generate unique instructor code with cryptographically random component
	 * Format: INST-YYYY-RRRR where RRRR is a random 4-digit number
	 *
	 * This approach avoids race conditions by using randomness instead of sequential counting.
	 * The database unique constraint ensures no duplicates even under high concurrency.
	 *
	 * If random collision occurs (rare with 10,000 possibilities per year), we retry
	 * up to maxRetries times before falling back to timestamp-based code.
	 *
	 * @param manager - EntityManager to use for database queries within transaction
	 * @param maxRetries - Maximum number of retry attempts on collision
	 */
	private async generateInstructorCode(manager: EntityManager, maxRetries = 10): Promise<string> {
		const year = new Date().getFullYear();

		for (let attempt = 1; attempt <= maxRetries; attempt++) {
			// Generate cryptographically random 4-digit number (0000-9999)
			const randomNumber = randomBytes(2).readUInt16BE(0) % 10000;
			const paddedNumber = String(randomNumber).padStart(4, '0');
			const instructorCode = `INST-${year}-${paddedNumber}`;

			// Check if this code already exists within the same transaction
			const existing = await manager.getRepository(InstructorProfileEntity).findOne({
				where: { instructorCode },
			});

			if (!existing) {
				this.logger.debug(
					`Generated instructor code: ${instructorCode} on attempt ${attempt}`,
				);
				return instructorCode;
			}

			this.logger.warn(
				`Instructor code ${instructorCode} collision on attempt ${attempt}/${maxRetries} (rare event)`,
			);

			// Small delay before retry to reduce collision probability
			if (attempt < maxRetries) {
				await new Promise(resolve => setTimeout(resolve, 10 * attempt));
			}
		}

		// Fallback: use timestamp-based code (extremely rare to reach here)
		const timestamp = Date.now().toString().slice(-6);
		const fallbackCode = `INST-${year}-T${timestamp.slice(-4)}`;

		this.logger.error(
			`Failed to generate random instructor code after ${maxRetries} attempts. Using timestamp fallback: ${fallbackCode}`,
		);

		return fallbackCode;
	}
}
