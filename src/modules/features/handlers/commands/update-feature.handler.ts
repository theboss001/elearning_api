import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { UpdateFeatureCommand } from '../../commands/update-feature.command';
import { FeaturesRepository } from '@repositories/features-repository';
import { FeatureUpdatedEvent } from '../../events/feature-updated.event';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';
import { validateFeatureKey } from '@utils/feature-constants';
@CommandHandler(UpdateFeatureCommand)
export class UpdateFeatureHandler implements ICommandHandler<UpdateFeatureCommand, void> {
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly eventBus: EventBus,
		private readonly featureException: FeatureExceptionsService,
	) {}

	async execute(command: UpdateFeatureCommand): Promise<void> {
		const { key, payload, lang } = command;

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
			}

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
