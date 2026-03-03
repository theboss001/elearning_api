import { UpdateTaxCommand } from '@app/taxes/commands';
import { TaxeEntity } from '@entities/taxe.entity';
import { CommandHandler } from '@nestjs/cqrs';
import { NotFoundException } from '@nestjs/common';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateTaxCommand)
export class UpdateTaxHandler extends ApplicationCommandHandler<UpdateTaxCommand, TaxeEntity> {
	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: UpdateTaxCommand): Promise<TaxeEntity> {
		const { queryRunnerId, id, rate, validFrom, validTo } = command;
		const taxesRepo = this.unitOfWork.getTaxesRepository(queryRunnerId);

		const existing = await taxesRepo.findById(id);
		if (!existing) {
			throw new NotFoundException(`Tax with ID '${id}' not found`);
		}

		const updateData: Partial<TaxeEntity> = {};
		if (rate !== undefined) updateData.rate = rate;
		if (validFrom !== undefined) updateData.validFrom = validFrom;
		if (validTo !== undefined) updateData.validTo = validTo;

		const updated = await taxesRepo.updateById(id, updateData);
		if (!updated) {
			throw new NotFoundException(`Tax with ID '${id}' not found`);
		}
		return updated;
	}
}
