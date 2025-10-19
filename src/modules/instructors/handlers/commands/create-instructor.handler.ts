import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateInstructorCommand } from '../../commands/create-instructor.command';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { InstructorEntity } from '@entities/instructor.entity';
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

			// Hash password - TODO: Implement proper password hashing with bcrypt
			const hashedPassword = password; // Temporary - should use bcrypt.hash(password, 10)

			// Create instructor entity
			const instructor = manager.create(InstructorEntity, {
				user: { id: userId },
				instructorCode,
				firstName,
				lastName,
				password: hashedPassword,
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
				await manager.createQueryBuilder().relation(InstructorEntity, 'languages').of(savedInstructor.id).add(languageIds);
			}

			this.logger.log(`Instructor created successfully with code: ${instructorCode}`);

			return await manager.findOne(InstructorEntity, {
				where: { id: savedInstructor.id },
				relations: ['country', 'languages', 'user'],
			});
		});
	}

	private async generateInstructorCode(): Promise<string> {
		const year = new Date().getFullYear();
		const count = await this.instructorsRepository.count();
		const paddedCount = String(count + 1).padStart(4, '0');
		return `INST-${year}-${paddedCount}`;
	}
}
