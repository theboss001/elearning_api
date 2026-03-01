import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { DeleteFeatureCommand } from '../../commands/execute-delete-feature.command';
import { FeatureDeletedEvent } from '../../events/feature-deleted.event';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';
import { validateFeatureKey } from '@utils/feature-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(DeleteFeatureCommand)
export class DeleteFeatureHandler extends ApplicationCommandHandler<DeleteFeatureCommand, void> {
	constructor(
		unitOfWork: UnitOfWork,
		eventBus: EventBus,
		private readonly featureException: FeatureExceptionsService,
	) {
		super(unitOfWork, eventBus);
	}

	async action(command: DeleteFeatureCommand): Promise<void> {
		const { queryRunnerId, key, lang } = command;

		try {
			validateFeatureKey(key);
		} catch (error) {
			await this.featureException.invalidKeyFormat(key, null, null, lang);
		}

		const featuresRepo = this.unitOfWork.getFeaturesRepository(queryRunnerId);
		const feature = await featuresRepo.getFeatureByKey(key);
		if (!feature) {
			await this.featureException.featureNotFoundException(key, null, null, lang);
			return;
		}
		await featuresRepo.deleteById(feature.id);

		this.event.publish(new FeatureDeletedEvent(key));
	}
}
