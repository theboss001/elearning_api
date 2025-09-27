import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetPaymentMethodsByCountryQuery } from '../../queries/get-payment-methods-by-country.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';

@QueryHandler(GetPaymentMethodsByCountryQuery)
export class GetPaymentMethodsByCountryHandler
  implements IQueryHandler<GetPaymentMethodsByCountryQuery>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(
    query: GetPaymentMethodsByCountryQuery,
  ): Promise<PaymentMethodEntity[]> {
    const { countryCode } = query;
    return await this.paymentMethodsRepository.getPaymentMethodsByCountryCode(
      countryCode,
    );
  }
}
