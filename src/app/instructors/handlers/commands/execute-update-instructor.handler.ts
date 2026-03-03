import { CommandHandler } from '@nestjs/cqrs';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { UpdateInstructorCommand } from '../../commands/execute-update-instructor.command';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateInstructorCommand)
export class UpdateInstructorHandler extends ApplicationCommandHandler<
	UpdateInstructorCommand,
	InstructorProfileEntity
> {
	private readonly logger = new Logger(UpdateInstructorHandler.name);

	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: UpdateInstructorCommand): Promise<InstructorProfileEntity> {
		const { queryRunnerId, id, updates } = command;

		this.logger.log(`Updating instructor: ${id}`);

		const instructorsRepo = this.unitOfWork.getInstructorsRepository(queryRunnerId);

		const instructor = await instructorsRepo.findByIdWithRelations(id, ['languages']);
		if (!instructor) {
			this.logger.warn(`Instructor ${id} not found`);
			throw new NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
			);
		}

		const { languageIds, ...instructorUpdates } = updates;

		if (Object.keys(instructorUpdates).length > 0) {
			type UpdatePayload = Partial<Omit<InstructorProfileEntity, 'id' | 'user' | 'languages'>>;
			await instructorsRepo.updateInstructorFields(id, instructorUpdates as UpdatePayload);
		}

		if (languageIds !== undefined) {
			if (languageIds.length > 0) {
				const existingIds = await instructorsRepo.getExistingLanguageIds(languageIds);
				if (existingIds.length !== languageIds.length) {
					const invalidIds = languageIds.filter(lid => !existingIds.includes(lid));
					throw new BadRequestException(`Invalid language IDs: ${invalidIds.join(', ')}`);
				}
			}
			await instructorsRepo.setInstructorLanguages(id, languageIds);
		}

		this.logger.log(`Instructor ${id} updated successfully`);

		const updatedInstructor = await instructorsRepo.findByIdWithRelations(id, [
			'country',
			'languages',
			'user',
			'badges',
		]);
		if (!updatedInstructor) {
			throw new NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
			);
		}

		return updatedInstructor;
	}
}
