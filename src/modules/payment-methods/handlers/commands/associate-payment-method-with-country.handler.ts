import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AssociatePaymentMethodWithCountryCommand } from '@modules/payment-methods/commands/associate-payment-method-with-country.command';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { CountryPaymentMethodEntity } from '../../../../entities/country-payment-method.entity';

@CommandHandler(AssociatePaymentMethodWithCountryCommand)
export class AssociatePaymentMethodWithCountryHandler
  implements ICommandHandler<AssociatePaymentMethodWithCountryCommand>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(
    command: AssociatePaymentMethodWithCountryCommand,
  ): Promise<CountryPaymentMethodEntity> {
    const { paymentMethodId, countryId } = command;
    return await this.paymentMethodsRepository.associatePaymentMethodWithCountry(
      paymentMethodId,
      countryId,
    );
  }
}
