import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetPaymentMethodsByCountryQuery } from '@modules/payment-methods/queries/get-payment-methods-by-country.query';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaymentMethodEntity } from '../../../../entities/payment-method.entity';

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
