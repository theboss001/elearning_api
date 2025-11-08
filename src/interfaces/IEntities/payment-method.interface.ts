import { IApplicationEntity } from './application-entity.interface';
import {
	PaymentMethodProvidersEnum,
	PaymentMethodTypeEnum,
} from '@enums/entities-enums/payment-method.enum';

export interface IPaymentMethod extends IApplicationEntity {
	provider: PaymentMethodProvidersEnum;
	type: PaymentMethodTypeEnum;
	isActivated: boolean;
}
