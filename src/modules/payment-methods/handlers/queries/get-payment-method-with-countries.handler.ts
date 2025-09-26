import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetPaymentMethodWithCountriesQuery } from '@modules/payment-methods/queries/get-payment-method-with-countries.query';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaymentMethodEntity } from '../../../../entities/payment-method.entity';

@QueryHandler(GetPaymentMethodWithCountriesQuery)
export class GetPaymentMethodWithCountriesHandler
  implements IQueryHandler<GetPaymentMethodWithCountriesQuery>
{
  constructor(private readonly paymentMethodsRepository: PaymentMethodsRepository) {}

  async execute(query: GetPaymentMethodWithCountriesQuery): Promise<PaymentMethodEntity | null> {
    const { id } = query;
    return await this.paymentMethodsRepository.getPaymentMethodWithCountries(id);
  }
}
