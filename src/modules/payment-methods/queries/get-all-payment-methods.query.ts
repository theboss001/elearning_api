import {
  PaymentMethodFilters,
  PaginationOptions,
} from '@repositories/payment-methods-repository/payment-methods-repository';

export class GetAllPaymentMethodsQuery {
  constructor(
    public readonly filters?: PaymentMethodFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
