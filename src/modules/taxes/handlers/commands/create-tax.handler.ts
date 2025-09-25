import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateTaxCommand } from '@modules/taxes/commands/create-tax.command';
import { TaxesRepository } from '@repositories/taxes-repository/taxes-repository';
import { TaxeEntity } from '../../../../entities/taxe.entity';

@CommandHandler(CreateTaxCommand)
export class CreateTaxHandler implements ICommandHandler<CreateTaxCommand> {
  constructor(private readonly taxesRepository: TaxesRepository) {}

  async execute(command: CreateTaxCommand): Promise<TaxeEntity> {
    const { countryId, rate, validFrom, validTo } = command;
    return await this.taxesRepository.createTaxForCountry(
      countryId,
      rate,
      validFrom,
      validTo,
    );
  }
}
