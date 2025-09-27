import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetPaymentMethodWithCountriesQuery } from '../../queries/get-payment-method-with-countries.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';

@QueryHandler(GetPaymentMethodWithCountriesQuery)
export class GetPaymentMethodWithCountriesHandler
  implements IQueryHandler<GetPaymentMethodWithCountriesQuery>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(
    query: GetPaymentMethodWithCountriesQuery,
  ): Promise<PaymentMethodEntity | null> {
    const { id } = query;
    return await this.paymentMethodsRepository.getPaymentMethodWithCountries(
      id,
    );
  }
}
