import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { DeleteFeatureCommand } from '../../commands/delete-feature.command';
import { FeaturesRepository } from '@repositories/features-repository';
import { FeatureDeletedEvent } from '../../events/feature-deleted.event';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';
import { validateFeatureKey } from '@utils/feature-constants';
@CommandHandler(DeleteFeatureCommand)
export class DeleteFeatureHandler implements ICommandHandler<DeleteFeatureCommand, void> {
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly eventBus: EventBus,
		private readonly featureException: FeatureExceptionsService,
	) {}

	async execute(command: DeleteFeatureCommand): Promise<void> {
		const { key, lang } = command;

		try {
			validateFeatureKey(key);
		} catch (error) {
			await this.featureException.invalidKeyFormat(key, null, null, lang);
		}

		await this.unitOfWork.executeInTransaction(async () => {
			const feature = await this.featuresRepository.getFeatureByKey(key);
			if (!feature) {
				await this.featureException.featureNotFoundException(
					key,
					null,
					null,
					lang,
				);
				return;
			}
			await this.featuresRepository.deleteById(feature.id);
		});

		this.eventBus.publish(new FeatureDeletedEvent(key));
	}
}
