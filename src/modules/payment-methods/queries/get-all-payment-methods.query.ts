import { PaymentMethodFilters } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaginationOptions } from '@repositories/typeorm-repository';

export class GetAllPaymentMethodsQuery {
  constructor(
    public readonly filters?: PaymentMethodFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
