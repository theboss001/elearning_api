import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { DeleteFeatureCommand } from '../../commands/delete-feature.command';
import { FeaturesRepository } from '@repositories/features-repository';
import { FeatureDeletedEvent } from '../../events/feature-deleted.event';
import { UnitOfWorkService } from '@repositories/unit-of-work';

@CommandHandler(DeleteFeatureCommand)
export class DeleteFeatureHandler implements ICommandHandler<DeleteFeatureCommand, void> {
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly eventBus: EventBus,
	) {}

	async execute(command: DeleteFeatureCommand): Promise<void> {
		const { key } = command;

		await this.unitOfWork.executeInTransaction(async () => {
			const feature = await this.featuresRepository.getFeatureByKey(key);
			if (feature) {
				await this.featuresRepository.deleteById(feature.id);
			}
		});

		this.eventBus.publish(new FeatureDeletedEvent(key));
	}
}
