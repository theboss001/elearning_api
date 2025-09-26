import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateTaxCommand } from '@modules/taxes/commands/create-tax.command';
import { TaxesRepository } from '@repositories/taxes-repository/taxes-repository';
import { TaxeEntity } from '../../../../entities/taxe.entity';
import { UnitOfWorkService } from '@repositories/unit-of-work/unit-of-work.service';

@CommandHandler(CreateTaxCommand)
export class CreateTaxHandler implements ICommandHandler<CreateTaxCommand> {
  constructor(
    private readonly taxesRepository: TaxesRepository,
    private readonly unitOfWork: UnitOfWorkService,
  ) {}

  async execute(command: CreateTaxCommand): Promise<TaxeEntity> {
    const { countryId, rate, validFrom, validTo } = command;
    
    // Use Unit of Work for transaction management
    return await this.unitOfWork.executeInTransaction(async (manager) => {
      // Validate country exists before creating tax
      const countryExists = await this.taxesRepository.exists({ countryId });
      if (!countryExists) {
        throw new Error(`Country with ID ${countryId} not found`);
      }
      
      // Create the tax within the transaction
      return await this.taxesRepository.createTaxForCountry(
        countryId,
        rate,
        validFrom,
        validTo,
      );
    });
  }
}
