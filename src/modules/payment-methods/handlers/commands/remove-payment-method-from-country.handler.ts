import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RemovePaymentMethodFromCountryCommand } from '@modules/payment-methods/commands/remove-payment-method-from-country.command';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';

@CommandHandler(RemovePaymentMethodFromCountryCommand)
export class RemovePaymentMethodFromCountryHandler
  implements ICommandHandler<RemovePaymentMethodFromCountryCommand>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(command: RemovePaymentMethodFromCountryCommand): Promise<void> {
    const { paymentMethodId, countryId } = command;
    await this.paymentMethodsRepository.removePaymentMethodFromCountry(
      paymentMethodId,
      countryId,
    );
  }
}
