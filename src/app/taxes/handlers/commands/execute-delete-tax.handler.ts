import { DeleteTaxCommand } from '@app/taxes/commands';
import { CommandHandler } from '@nestjs/cqrs';
import { NotFoundException } from '@nestjs/common';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(DeleteTaxCommand)
export class DeleteTaxHandler extends ApplicationCommandHandler<DeleteTaxCommand, void> {
	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: DeleteTaxCommand): Promise<void> {
		const { queryRunnerId, id } = command;
		const taxesRepo = this.unitOfWork.getTaxesRepository(queryRunnerId);

		const existing = await taxesRepo.findById(id);
		if (!existing) {
			throw new NotFoundException(`Tax with ID '${id}' not found`);
		}

		await taxesRepo.deleteById(id);
	}
}
