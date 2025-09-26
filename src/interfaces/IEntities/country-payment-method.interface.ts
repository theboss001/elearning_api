import { IApplicationEntity } from './application-entity.interface';

export interface ICountryPaymentMethod extends IApplicationEntity {
  paymentMethodId: string;
  countryId: string;
}
