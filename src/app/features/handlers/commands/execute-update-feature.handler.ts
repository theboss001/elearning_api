import { UpdateFeatureCommand } from "@app/features/commands";
import { FeatureUpdatedEvent } from "@app/features/events";
import { ApplicationCommandHandler } from "@common/commands";
import { ScopeEnum, StateEnum, FeatureTypeEnum } from "@enums/entities-enums";
import { FeatureExceptionsService } from "@exceptions/feature-exceptions.service";
import { CommandHandler, EventBus } from "@nestjs/cqrs";
import { UnitOfWork } from "@repositories/unit-of-work";
import { validateFeatureKey } from "@utils/feature-constants";


@CommandHandler(UpdateFeatureCommand)
export class UpdateFeatureHandler extends ApplicationCommandHandler<UpdateFeatureCommand, void> {
	constructor(
		unitOfWork: UnitOfWork,
		eventBus: EventBus,
		private readonly featureException: FeatureExceptionsService,
	) {
		super(unitOfWork, eventBus);
	}

	async action(command: UpdateFeatureCommand): Promise<void> {
		const { queryRunnerId, key, payload, lang } = command;

		try {
			validateFeatureKey(key);
		} catch (error) {
			await this.featureException.invalidKeyFormat(key, null, null, lang);
		}

		const featuresRepo = this.unitOfWork.getFeaturesRepository(queryRunnerId);
		const feature = await featuresRepo.getFeatureByKey(key);
		if (!feature) {
			await this.featureException.featureNotFoundException(key, null, null, lang);
		}

		await featuresRepo.updateById(feature.id, {
			scope: payload.scope as ScopeEnum,
			state: payload.state as StateEnum,
			enabled: payload.enabled,
			type: (payload.type as FeatureTypeEnum) ?? feature.type,
			description: payload.description,
		});

		this.event.publish(new FeatureUpdatedEvent(key, payload));
	}
}
