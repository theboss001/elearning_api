import { CommandHandler, EventBus } from '@nestjs/cqrs';
import { SetFeatureCommand } from '../../commands/execute-set-feature.command';
import { FeatureSetEvent } from '../../events/feature-set.event';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entities-enums';
import { ConflictException } from '@nestjs/common';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(SetFeatureCommand)
export class SetFeatureHandler extends ApplicationCommandHandler<SetFeatureCommand, void> {
	constructor(unitOfWork: UnitOfWork, eventBus: EventBus) {
		super(unitOfWork, eventBus);
	}

	async action(command: SetFeatureCommand): Promise<void> {
		const { queryRunnerId, key, scope, state, enabled, description } = command;

		const featuresRepo = this.unitOfWork.getFeaturesRepository(queryRunnerId);

		const existingFeature = await featuresRepo.getFeatureByKey(key);
		if (existingFeature) {
			throw new ConflictException(`Feature '${key}' already exists`);
		}

		await featuresRepo.upsertFeature(key, {
			scope: scope as ScopeEnum,
			state: state as StateEnum,
			enabled,
			type: FeatureTypeEnum.RELEASE,
			description,
		});

		this.event.publish(new FeatureSetEvent(key, scope, state, enabled, description));
	}
}
