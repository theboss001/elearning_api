import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { DeleteFeatureCommand } from '../../commands/execute-delete-feature.command';
import { FeatureDeletedEvent } from '../../events/feature-deleted.event';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { validateFeatureKey } from '@utils/feature-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(DeleteFeatureCommand)
export class DeleteFeatureHandler extends ApplicationCommandHandler<DeleteFeatureCommand, void> {
	constructor(unitOfWork: UnitOfWork, eventBus: EventBus) {
		super(unitOfWork, eventBus);
	}

	async action(command: DeleteFeatureCommand): Promise<void> {
		const { queryRunnerId, key } = command;

		try {
			validateFeatureKey(key);
			const featuresRepo = this.unitOfWork.getFeaturesRepository(queryRunnerId);
			const feature = await featuresRepo.getFeatureByKey(key);

			if (!feature) {
				throw new NotFoundException(`Feature '${key}' not found`);
			}

			await featuresRepo.deleteById(feature.id);

			this.event.publish(new FeatureDeletedEvent(key));
		} catch {
			throw new BadRequestException(`Invalid feature key format: '${key}'`);
		}
	}
}
