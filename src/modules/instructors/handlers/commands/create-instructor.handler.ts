import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateInstructorCommand } from '../../commands/create-instructor.command';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { InstructorEntity } from '@entities/instructor.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entites-enums';
import { DataSource } from 'typeorm';

@CommandHandler(CreateInstructorCommand)
export class CreateInstructorHandler implements ICommandHandler<CreateInstructorCommand> {
	private readonly logger = new Logger(CreateInstructorHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
		private readonly dataSource: DataSource,
	) {}

	async execute(command: CreateInstructorCommand): Promise<InstructorEntity> {
		const {
			userId,
			firstName,
			lastName,
			password,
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
			featured,
			notes,
			lang,
		} = command;

		this.logger.log(`Creating instructor for user: ${userId}`);

		try {
			return await this.unitOfWork.executeInTransaction(async manager => {
				// Check if user already has an instructor profile
				const userRepo = manager.getRepository(InstructorEntity);
				const existingInstructor = await userRepo
					.createQueryBuilder('instructor')
					.innerJoin('instructor.user', 'user')
					.where('user.id = :userId', { userId })
					.getOne();

				if (existingInstructor) {
					this.logger.warn(`User ${userId} already has an instructor profile`);
					await this.exceptionService.ConflictException(
						InstructorTranslationKeys[InstructorErrorCodes.USER_ALREADY_INSTRUCTOR],
						undefined,
						lang,
					);
				}

				// Generate unique instructor code
				const instructorCode = await this.generateInstructorCode();

				// Create instructor entity
				// Note: Password will be automatically hashed by the entity @BeforeInsert hook
				const instructor = manager.create(InstructorEntity, {
					user: { id: userId },
					instructorCode,
					firstName,
					lastName,
					password,
					profilePictureUrl,
					expertiseArea,
					specializations,
					countryId,
					educationLevel: educationLevel as InstructorEducationLevelEnum,
					certifications,
					experienceYear,
					bio,
					timezone,
					teachingStyle,
					contentFormatPreferences: contentFormatPreferences || [],
					contactEmail,
					website,
					socialLinks: socialLinks || {},
					availabilityStatus:
						(availabilityStatus as InstructorAvailabilityStatusEnum) ||
						InstructorAvailabilityStatusEnum.PENDING_VERIFICATION,
					verificationStatus: InstructorVerificationStatusEnum.PENDING,
					status: InstructorStatusEnum.ACTIVE,
					featured: featured || false,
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
					commissionRate: 30,
					lifetimeEnrollments: 0,
					avgCourseCompletionRate: 0,
					onboardingCompleted: false,
				});

				const savedInstructor = await manager.save(InstructorEntity, instructor);

				// Associate languages if provided
				if (languageIds && languageIds.length > 0) {
					// Validate that all language IDs exist
					const languageRepo = manager.getRepository(SupportedLanguageEntity);
					const existingLanguages = await languageRepo
						.createQueryBuilder('lang')
						.where('lang.id IN (:...languageIds)', { languageIds })
						.getMany();

					if (existingLanguages.length !== languageIds.length) {
						const existingIds = existingLanguages.map(l => l.id);
						const invalidIds = languageIds.filter(id => !existingIds.includes(id));
						this.logger.warn(`Invalid language IDs: ${invalidIds.join(', ')}`);
						await this.exceptionService.BadRequestException(
							'common.validation.invalidLanguageIds',
							`Invalid language IDs: ${invalidIds.join(', ')}`,
							lang,
						);
					}

					await manager
						.createQueryBuilder()
						.relation(InstructorEntity, 'languages')
						.of(savedInstructor.id)
						.add(languageIds);
				}

				this.logger.log(`Instructor created successfully with code: ${instructorCode}`);

				// Return created instructor with relations
				const createdInstructor = await manager.findOne(InstructorEntity, {
					where: { id: savedInstructor.id },
					relations: ['country', 'languages', 'user'],
				});

				if (!createdInstructor) {
					this.logger.error(`Failed to retrieve created instructor ${savedInstructor.id}`);
					throw new Error('Failed to retrieve created instructor');
				}

				return createdInstructor;
			});
		} catch (error) {
			this.logger.error(`Error creating instructor: ${error.message}`, error.stack);

			// Handle unique constraint violations
			if (error.code === '23505' || error.message?.includes('unique constraint')) {
				if (error.message?.includes('instructorCode')) {
					await this.exceptionService.ConflictException(
						InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_CODE_ALREADY_EXISTS],
						undefined,
						lang,
					);
				}
			}

			// Re-throw other errors
			throw error;
		}
	}

	/**
	 * Generate unique instructor code with retry logic to handle race conditions
	 * Format: INST-YYYY-NNNN
	 */
	private async generateInstructorCode(maxRetries = 5): Promise<string> {
		for (let attempt = 1; attempt <= maxRetries; attempt++) {
			const year = new Date().getFullYear();

			// Use database to get the next sequence number atomically
			const result = await this.dataSource.query(
				`
				SELECT COALESCE(
					MAX(CAST(SUBSTRING(instructor_code FROM 11) AS INTEGER)), 
					0
				) + 1 as next_number
				FROM instructor
				WHERE instructor_code LIKE $1
			`,
				[`INST-${year}-%`],
			);

			const nextNumber = result[0]?.next_number || 1;
			const paddedNumber = String(nextNumber).padStart(4, '0');
			const instructorCode = `INST-${year}-${paddedNumber}`;

			// Verify uniqueness before returning
			const existing = await this.instructorsRepository.findOne({
				instructorCode,
			});

			if (!existing) {
				return instructorCode;
			}

			this.logger.warn(`Instructor code ${instructorCode} collision on attempt ${attempt}`);
		}

		// Fallback: use UUID suffix if all retries fail
		const year = new Date().getFullYear();
		const timestamp = Date.now().toString().slice(-4);
		return `INST-${year}-${timestamp}`;
	}
}
