import { PaymentMethodFilters } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaginationOptions } from '@repositories/typeorm-repository';

export class GetAllPaymentMethodsWithCountriesQuery {
  constructor(
    public readonly filters?: PaymentMethodFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
