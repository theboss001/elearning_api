import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateTaxCommand } from '@modules/taxes/commands/update-tax.command';
import { TaxesRepository } from '@repositories/taxes-repository/taxes-repository';
import { TaxeEntity } from '../../../../entities/taxe.entity';

@CommandHandler(UpdateTaxCommand)
export class UpdateTaxHandler implements ICommandHandler<UpdateTaxCommand> {
  constructor(private readonly taxesRepository: TaxesRepository) {}

  async execute(command: UpdateTaxCommand): Promise<TaxeEntity | null> {
    const { id, rate, validFrom, validTo } = command;

    const updateData: Partial<TaxeEntity> = {};
    if (rate !== undefined) updateData.rate = rate;
    if (validFrom !== undefined) updateData.validFrom = validFrom;
    if (validTo !== undefined) updateData.validTo = validTo;

    return await this.taxesRepository.updateById(id, updateData);
  }
}
