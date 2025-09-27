import { PaginationOptions } from './pagination.interface';
import {
  PaymentMethodProvidersEnum,
  PaymentMethodTypeEnum,
} from '@enums/entites-enums';

export interface PaymentMethodFilters {
  provider?: PaymentMethodProvidersEnum;
  type?: PaymentMethodTypeEnum;
  isActivated?: boolean;
  countryId?: string;
  countryCode?: string;
  search?: string;
}

export interface PaymentMethodWithFiltersOptions {
  filters?: PaymentMethodFilters;
  pagination?: PaginationOptions;
}

export interface PaymentMethodByIdOptions {
  id: string;
}

export interface PaymentMethodsByCountryOptions {
  countryCode: string;
}
