import {
	PaymentMethodProvidersEnum,
	PaymentMethodTypeEnum,
} from '@enums/entities-enums/payment-method.enum';
import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class CreatePaymentMethodCommand extends ApplicationCommand {
	readonly provider: PaymentMethodProvidersEnum;
	readonly type: PaymentMethodTypeEnum;
	readonly isActivated: boolean;
	readonly lang?: string;

	constructor(
		props: CreatePaymentMethodCommand,
	) {
		super(props);
		this.provider = props.provider;
		this.type = props.type;
		this.isActivated = props.isActivated ?? true;
		this.lang = props.lang;
	}
}
