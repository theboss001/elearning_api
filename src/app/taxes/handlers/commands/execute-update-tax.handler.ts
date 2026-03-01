import { UpdateTaxCommand } from '@app/taxes/commands';
import { TaxeEntity } from '@entities/taxe.entity';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateTaxCommand)
export class UpdateTaxHandler extends ApplicationCommandHandler<
	UpdateTaxCommand,
	TaxeEntity | null
> {
	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: UpdateTaxCommand): Promise<TaxeEntity | null> {
		const { queryRunnerId, id, rate, validFrom, validTo } = command;
		const taxesRepo = this.unitOfWork.getTaxesRepository(queryRunnerId);

		const updateData: Partial<TaxeEntity> = {};
		if (rate !== undefined) updateData.rate = rate;
		if (validFrom !== undefined) updateData.validFrom = validFrom;
		if (validTo !== undefined) updateData.validTo = validTo;

		return taxesRepo.updateById(id, updateData);
	}
}
