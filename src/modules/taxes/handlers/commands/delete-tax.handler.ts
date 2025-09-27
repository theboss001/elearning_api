import { DeleteTaxCommand } from '@modules/taxes/commands';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { TaxesRepository } from '@repositories/taxes-repository';

@CommandHandler(DeleteTaxCommand)
export class DeleteTaxHandler implements ICommandHandler<DeleteTaxCommand> {
  constructor(private readonly taxesRepository: TaxesRepository) {}

  async execute(command: DeleteTaxCommand): Promise<void> {
    const { id } = command;
    await this.taxesRepository.deleteById(id);
  }
}
