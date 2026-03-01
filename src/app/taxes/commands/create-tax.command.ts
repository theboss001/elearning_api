import { ApplicationCommand } from "@common/commands/application-command";

export class CreateTaxCommand extends ApplicationCommand{
	 countryId: string;
	 rate: number;
	 validFrom?: Date;
	 validTo?: Date;
	constructor(
		props: CreateTaxCommand,
	) {
		super(props);

		this.countryId = props.countryId;
		this.rate = props.rate;
		this.validFrom = props.validFrom;
		this.validTo = props.validTo;
	}
}
