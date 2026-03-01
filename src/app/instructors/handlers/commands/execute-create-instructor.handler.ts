import { CreateInstructorCommand } from '@app/instructors/commands';
import { InstructorProfileCreatedEvent } from '@app/instructors/events/cmd/instructor-profile-created.event';
import { InstructorProfileCreationFailedEvent } from '@app/instructors/events/cmd/instructor-profile-creation-failed.event';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { RoleName, RoleEntity } from '@entities/role.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import {
	InstructorEducationLevelEnum,
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
} from '@enums/entities-enums';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Logger, Inject } from '@nestjs/common';
import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorTranslationKeys, InstructorErrorCodes } from '@utils/instructor-constants';
import { randomBytes } from 'crypto';
import { EntityManager } from 'typeorm';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreateInstructorCommand)
export class CreateInstructorHandler extends ApplicationCommandHandler<
	CreateInstructorCommand,
	InstructorProfileEntity
> {
	private readonly logger = new Logger(CreateInstructorHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		eventBus: EventBus,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork, eventBus);
	}

	async action(command: CreateInstructorCommand): Promise<InstructorProfileEntity> {
		const {
			queryRunnerId,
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
			const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;
			const instructorsRepo = this.unitOfWork.getInstructorsRepository(queryRunnerId);
			const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
			const countriesRepo = this.unitOfWork.getCountriesRepository(queryRunnerId);

			const user = await userRepo.findById(userId, { relations: ['roles'] });
			if (!user) {
				this.logger.warn(`User ${userId} not found`);
				return this.exceptionService.NotFoundException(
					'user.notFound',
					`User with ID ${userId} does not exist`,
					lang,
				) as never;
			}

			if (!user.roles?.some(role => role.name === RoleName.INSTRUCTOR)) {
				const instructorRole = await manager.findOne(RoleEntity, {
					where: { name: RoleName.INSTRUCTOR },
				});
				if (!instructorRole) {
					throw new Error('Instructor role not configured');
				}
				await userRepo.assignRoles(userId, [RoleName.INSTRUCTOR]);
			}

			const country = await countriesRepo.findById(countryId);
			if (!country) {
				this.logger.warn(`Country ${countryId} not found`);
				return this.exceptionService.NotFoundException(
					'country.notFound',
					`Country with ID ${countryId} does not exist`,
					lang,
				) as never;
			}

			const existingInstructor = await instructorsRepo
				.getRepository()
				.createQueryBuilder('instructor')
				.innerJoin('instructor.user', 'user')
				.where('user.id = :userId', { userId })
				.getOne();

			if (existingInstructor) {
				return this.exceptionService.ConflictException(
					InstructorTranslationKeys[InstructorErrorCodes.USER_ALREADY_INSTRUCTOR],
					undefined,
					lang,
				) as never;
			}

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
							.filter(v => v.length > 0)
					: [];

			const instructor = instructorsRepo.getRepository().create({
				user: { id: userId },
				instructorCode,
				firstName,
				lastName,
				profilePictureUrl: profilePictureUrl ?? user.profilePictureUrl ?? null,
				expertiseArea,
				specializations: normalizeStringArray(specializations),
				countryId,
				educationLevel: educationLevel as InstructorEducationLevelEnum,
				certifications: normalizeStringArray(certifications),
				experienceYear:
					typeof experienceYear === 'number' && Number.isFinite(experienceYear)
						? experienceYear
						: 0,
				bio,
				timezone,
				teachingStyle,
				contentFormatPreferences: normalizeStringArray(contentFormatPreferences),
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

			const savedInstructor = await instructorsRepo.getRepository().save(instructor);

			if (languageIds && languageIds.length > 0) {
				const languageRepo = manager.getRepository(SupportedLanguageEntity);
				const existingLanguages = await languageRepo
					.createQueryBuilder('lang')
					.where('lang.id IN (:...languageIds)', { languageIds })
					.getMany();

				if (existingLanguages.length !== languageIds.length) {
					const invalidIds = languageIds.filter(
						id => !existingLanguages.map(l => l.id).includes(id),
					);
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

			const createdInstructor = await instructorsRepo.findById(savedInstructor.id, {
				relations: ['country', 'languages', 'user'],
			});
			if (!createdInstructor) {
				throw new Error('Failed to retrieve created instructor');
			}

			this.event.publish(new InstructorProfileCreatedEvent(createdInstructor, userId, lang));
			return createdInstructor;
		} catch (error: any) {
			this.logger.error(`Error creating instructor: ${error.message}`, error.stack);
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
			this.event.publish(
				new InstructorProfileCreationFailedEvent(userId, error.message, lang),
			);
			throw error;
		}
	}

	private async generateInstructorCode(manager: EntityManager, maxRetries = 10): Promise<string> {
		const year = new Date().getFullYear();
		for (let attempt = 1; attempt <= maxRetries; attempt++) {
			const randomNumber = randomBytes(2).readUInt16BE(0) % 10000;
			const instructorCode = `INST-${year}-${String(randomNumber).padStart(4, '0')}`;
			const existing = await manager
				.getRepository(InstructorProfileEntity)
				.findOne({ where: { instructorCode } });
			if (!existing) return instructorCode;
			if (attempt < maxRetries)
				await new Promise(resolve => setTimeout(resolve, 10 * attempt));
		}
		const timestamp = Date.now().toString().slice(-6);
		return `INST-${year}-T${timestamp.slice(-4)}`;
	}
}
