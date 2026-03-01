import { ApplicationCommand } from '@common/commands/application-command';

export class RemovePaymentMethodFromCountryCommand extends ApplicationCommand {
	readonly paymentMethodId: string;
	readonly countryId: string;
	readonly lang?: string;

	constructor(
		props: RemovePaymentMethodFromCountryCommand,
	) {
		super(props);
		this.paymentMethodId = props.paymentMethodId;
		this.countryId = props.countryId;
		this.lang = props.lang;
	}
}
