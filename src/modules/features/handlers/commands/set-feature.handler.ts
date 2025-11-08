import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { SetFeatureCommand } from '../../commands/set-feature.command';
import { FeaturesRepository } from '@repositories/features-repository';
import { FeatureSetEvent } from '../../events/feature-set.event';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entities-enums';
import { FeatureExceptionsService } from '@exceptions/feature-exceptions.service';

@CommandHandler(SetFeatureCommand)
export class SetFeatureHandler implements ICommandHandler<SetFeatureCommand, void> {
	constructor(
		private readonly featuresRepository: FeaturesRepository,
		private readonly unitOfWork: UnitOfWorkService,
		private readonly featureExceptionService: FeatureExceptionsService,
		private readonly eventBus: EventBus,
	) {}

	async execute(command: SetFeatureCommand): Promise<void> {
		const { key, scope, state, enabled, description, lang } = command;

		const existingFeature = await this.featuresRepository.getFeatureByKey(key);

		if (existingFeature) {
			await this.featureExceptionService.featureAlreadyExistsException(
				key,
				undefined,
				undefined,
				lang,
			);
			return;
		}

		await this.unitOfWork.executeInTransaction(async () => {
			await this.featuresRepository.upsertFeature(key, {
				scope: scope as ScopeEnum,
				state: state as StateEnum,
				enabled,
				type: FeatureTypeEnum.RELEASE,
				description,
			});
		});

		this.eventBus.publish(new FeatureSetEvent(key, scope, state, enabled, description));
	}
}
