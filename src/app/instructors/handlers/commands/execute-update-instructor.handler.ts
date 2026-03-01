import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateInstructorCommand } from '../../commands/execute-update-instructor.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateInstructorCommand)
export class UpdateInstructorHandler extends ApplicationCommandHandler<
	UpdateInstructorCommand,
	InstructorProfileEntity
> {
	private readonly logger = new Logger(UpdateInstructorHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateInstructorCommand): Promise<InstructorProfileEntity> {
		const { queryRunnerId, id, updates, lang } = command;

		this.logger.log(`Updating instructor: ${id}`);

		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		const instructor = await manager.findOne(InstructorProfileEntity, {
			where: { id },
			relations: ['languages'],
		});

		if (!instructor) {
			this.logger.warn(`Instructor ${id} not found`);
			this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
				undefined,
				lang,
			);
		}

		const { languageIds, ...instructorUpdates } = updates;

		if (Object.keys(instructorUpdates).length > 0) {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			await manager.update(InstructorProfileEntity, id, instructorUpdates as any);
		}

		if (languageIds !== undefined) {
			if (languageIds.length > 0) {
				const languageRepo = manager.getRepository(SupportedLanguageEntity);
				const existingLanguages = await languageRepo
					.createQueryBuilder('lang')
					.where('lang.id IN (:...languageIds)', { languageIds })
					.getMany();

				if (existingLanguages.length !== languageIds.length) {
					const existingIds = existingLanguages.map(l => l.id);
					const invalidIds = languageIds.filter(id => !existingIds.includes(id));
					this.exceptionService.BadRequestException(
						'common.validation.invalidLanguageIds',
						`Invalid language IDs: ${invalidIds.join(', ')}`,
						lang,
					);
				}
			}

			await manager
				.createQueryBuilder()
				.relation(InstructorProfileEntity, 'languages')
				.of(id)
				.addAndRemove(languageIds, instructor.languages?.map(l => l.id) || []);
		}

		this.logger.log(`Instructor ${id} updated successfully`);

		const updatedInstructor = await manager.findOne(InstructorProfileEntity, {
			where: { id },
			relations: ['country', 'languages', 'user', 'badges'],
		});

		if (!updatedInstructor) {
			this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
				undefined,
				lang,
			);
		}

		return updatedInstructor;
	}
}
