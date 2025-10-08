import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { UpdateFeatureCommand } from '../../commands/update-feature.command';
import { FeaturesRepository } from '@repositories/features-repository';
import { FeatureUpdatedEvent } from '../../events/feature-updated.event';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';

@CommandHandler(UpdateFeatureCommand)
export class UpdateFeatureHandler implements ICommandHandler<UpdateFeatureCommand, void> {
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly eventBus: EventBus,
	) {}

	async execute(command: UpdateFeatureCommand): Promise<void> {
		const { key, payload } = command;

		await this.unitOfWork.executeInTransaction(async () => {
			const feature = await this.featuresRepository.getFeatureByKey(key);
			if (!feature) return;

			await this.featuresRepository.updateById(feature.id, {
				scope: payload.scope as ScopeEnum,
				state: payload.state as StateEnum,
				enabled: payload.enabled,
				type: (payload.type as FeatureTypeEnum) ?? feature.type,
				description: payload.description,
			});
		});

		this.eventBus.publish(new FeatureUpdatedEvent(key, payload));
	}
}
