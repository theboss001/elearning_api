import { CreateInstructorCommand } from '@app/instructors/commands';
import { InstructorProfileCreatedEvent } from '@app/instructors/events/cmd/instructor-profile-created.event';
import { InstructorProfileCreationFailedEvent } from '@app/instructors/events/cmd/instructor-profile-creation-failed.event';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import {
	BadRequestException,
	ConflictException,
	HttpException,
	Logger,
	NotFoundException,
} from '@nestjs/common';
import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { InstructorTranslationKeys, InstructorErrorCodes } from '@utils/instructor-constants';
import { normalizeStringArray } from '@utils/array.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';
import type { CreateInstructorRepositoryData } from '@repositories/instructors-repository';

@CommandHandler(CreateInstructorCommand)
export class CreateInstructorHandler extends ApplicationCommandHandler<
	CreateInstructorCommand,
	InstructorProfileEntity
> {
	private readonly logger = new Logger(CreateInstructorHandler.name);

	constructor(unitOfWork: UnitOfWork, eventBus: EventBus) {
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
			const instructorsRepo = this.unitOfWork.getInstructorsRepository(queryRunnerId);
			const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
			const countriesRepo = this.unitOfWork.getCountriesRepository(queryRunnerId);

			const user = await userRepo.findById(userId, { relations: ['roles'] });
			if (!user) {
				this.logger.warn(`User ${userId} not found`);
				throw new NotFoundException(`User with ID ${userId} does not exist`);
			}

			await userRepo.ensureUserHasInstructorRole(userId);

			const country = await countriesRepo.findById(countryId);
			if (!country) {
				this.logger.warn(`Country ${countryId} not found`);
				throw new NotFoundException(`Country with ID ${countryId} does not exist`);
			}

			const existingInstructor = await instructorsRepo.findByUserId(userId);
			if (existingInstructor) {
				throw new ConflictException(
					InstructorTranslationKeys[InstructorErrorCodes.USER_ALREADY_INSTRUCTOR],
				);
			}

			const createData: CreateInstructorRepositoryData = {
				userId,
				firstName,
				lastName,
				profilePictureUrl: profilePictureUrl ?? user.profilePictureUrl ?? null,
				expertiseArea,
				specializations: normalizeStringArray(specializations),
				countryId,
				educationLevel: educationLevel as InstructorProfileEntity['educationLevel'],
				certifications: normalizeStringArray(certifications),
				experienceYear:
					typeof experienceYear === 'number' && Number.isFinite(experienceYear)
						? experienceYear
						: undefined,
				bio,
				timezone,
				teachingStyle,
				contentFormatPreferences: normalizeStringArray(contentFormatPreferences),
				contactEmail,
				website,
				socialLinks: socialLinks ?? undefined,
				availabilityStatus: availabilityStatus as
					| InstructorProfileEntity['availabilityStatus']
					| undefined,
				notes,
			};

			const savedInstructor = await instructorsRepo.createAndSaveInstructor(createData);

			if (languageIds && languageIds.length > 0) {
				const existingIds = await instructorsRepo.getExistingLanguageIds(languageIds);
				if (existingIds.length !== languageIds.length) {
					const invalidIds = languageIds.filter(lid => !existingIds.includes(lid));
					throw new BadRequestException(`Invalid language IDs: ${invalidIds.join(', ')}`);
				}
				await instructorsRepo.setInstructorLanguages(savedInstructor.id, languageIds);
			}

			const createdInstructor = await instructorsRepo.findById(savedInstructor.id, {
				relations: ['country', 'languages', 'user'],
			});
			if (!createdInstructor) {
				throw new Error('Failed to retrieve created instructor');
			}

			this.event.publish(new InstructorProfileCreatedEvent(createdInstructor, userId, lang));
			return createdInstructor;
		} catch (error: unknown) {
			if (error instanceof HttpException) {
				this.event.publish(
					new InstructorProfileCreationFailedEvent(userId, error.message, lang),
				);
				throw error;
			}
			const err = error as { message?: string; code?: string; stack?: string };
			this.logger.error(`Error creating instructor: ${err.message ?? String(error)}`, err.stack);
			if (err.code === '23505' || err.message?.includes('unique constraint')) {
				if (err.message?.includes('instructorCode')) {
					const conflictException = new ConflictException(
						InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_CODE_ALREADY_EXISTS],
					);
					this.event.publish(
						new InstructorProfileCreationFailedEvent(userId, conflictException.message, lang),
					);
					throw conflictException;
				}
			}
			this.event.publish(new InstructorProfileCreationFailedEvent(userId, err.message ?? '', lang));
			throw error;
		}
	}
}
