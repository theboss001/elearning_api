import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateInstructorCommand } from '../../commands/update-instructor.command';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { InstructorEntity } from '@entities/instructor.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';

@CommandHandler(UpdateInstructorCommand)
export class UpdateInstructorHandler implements ICommandHandler<UpdateInstructorCommand> {
	private readonly logger = new Logger(UpdateInstructorHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateInstructorCommand): Promise<InstructorEntity> {
		const { id, updates, lang } = command;

		this.logger.log(`Updating instructor: ${id}`);

		return await this.unitOfWork.executeInTransaction(async manager => {
			// Fetch instructor within transaction with languages relation
			const instructor = await manager.findOne(InstructorEntity, {
				where: { id },
				relations: ['languages'],
			});

			if (!instructor) {
				this.logger.warn(`Instructor ${id} not found`);
				await this.exceptionService.NotFoundException(
					InstructorTranslationKeys[
						InstructorErrorCodes.INSTRUCTOR_NOT_FOUND
					],
					undefined,
					lang,
				);
			}

			// Extract languageIds if present
			const { languageIds, ...instructorUpdates } = updates;

			// Update instructor fields
			if (Object.keys(instructorUpdates).length > 0) {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				await manager.update(
					InstructorEntity,
					id,
					instructorUpdates as any,
				);
			}

			// Update languages if provided
			if (languageIds !== undefined) {
				// Validate that all language IDs exist
				if (languageIds.length > 0) {
					const languageRepo =
						manager.getRepository(SupportedLanguageEntity);
					const existingLanguages = await languageRepo
						.createQueryBuilder('lang')
						.where('lang.id IN (:...languageIds)', {
							languageIds,
						})
						.getMany();

					if (existingLanguages.length !== languageIds.length) {
						const existingIds = existingLanguages.map(
							l => l.id,
						);
						const invalidIds = languageIds.filter(
							id => !existingIds.includes(id),
						);
						this.logger.warn(
							`Invalid language IDs: ${invalidIds.join(', ')}`,
						);
						await this.exceptionService.BadRequestException(
							'common.validation.invalidLanguageIds',
							`Invalid language IDs: ${invalidIds.join(', ')}`,
							lang,
						);
					}
				}

				// Remove existing language associations and add new ones
				await manager
					.createQueryBuilder()
					.relation(InstructorEntity, 'languages')
					.of(id)
					.addAndRemove(
						languageIds,
						instructor.languages?.map(l => l.id) || [],
					);
			}
			this.logger.log(`Instructor ${id} updated successfully`);

			// Return updated instructor with relations
			const updatedInstructor = await manager.findOne(InstructorEntity, {
				where: { id },
				relations: ['country', 'languages', 'user', 'badges'],
			});

			if (!updatedInstructor) {
				this.logger.error(`Failed to retrieve updated instructor ${id}`);
				await this.exceptionService.NotFoundException(
					InstructorTranslationKeys[
						InstructorErrorCodes.INSTRUCTOR_NOT_FOUND
					],
					undefined,
					lang,
				);
			}

			return updatedInstructor;
		});
	}
}
