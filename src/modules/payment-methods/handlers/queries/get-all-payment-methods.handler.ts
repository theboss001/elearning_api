import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAllPaymentMethodsQuery } from '@modules/payment-methods/queries/get-all-payment-methods.query';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaymentMethodEntity } from '../../../../entities/payment-method.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetAllPaymentMethodsQuery)
export class GetAllPaymentMethodsHandler
  implements IQueryHandler<GetAllPaymentMethodsQuery>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(
    query: GetAllPaymentMethodsQuery,
  ): Promise<PaymentMethodEntity[] | PaginatedResult<PaymentMethodEntity>> {
    const { filters, pagination } = query;
    return await this.paymentMethodsRepository.getAllPaymentMethods(
      filters,
      pagination,
    );
  }
}
