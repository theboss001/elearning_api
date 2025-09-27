import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetAllPaymentMethodsWithCountriesQuery } from '../../queries/get-all-payment-methods-with-countries.query';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetAllPaymentMethodsWithCountriesQuery)
export class GetAllPaymentMethodsWithCountriesHandler
  implements IQueryHandler<GetAllPaymentMethodsWithCountriesQuery>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(
    query: GetAllPaymentMethodsWithCountriesQuery,
  ): Promise<PaymentMethodEntity[] | PaginatedResult<PaymentMethodEntity>> {
    const { filters, pagination } = query;
    // Use the existing getAllPaymentMethods method which now includes countries
    return await this.paymentMethodsRepository.getAllPaymentMethods(
      filters,
      pagination,
    );
  }
}
