import {
	PaymentMethodProvidersEnum,
	PaymentMethodTypeEnum,
} from '@enums/entities-enums/payment-method.enum';
import { ApplicationCommand } from '@common/commands/application-command';

export class CreatePaymentMethodWithCountryCommand extends ApplicationCommand {
	readonly provider: PaymentMethodProvidersEnum;
	readonly type: PaymentMethodTypeEnum;
	readonly isActivated: boolean;
	readonly countryId: string;
	readonly lang?: string;

	constructor(
		props: CreatePaymentMethodWithCountryCommand,
	) {
		super(props);
		this.provider = props.provider;
		this.type = props.type;
		this.isActivated = props.isActivated;
		this.countryId = props.countryId;
		this.lang = props.lang;
	}
}
