import { ApplicationCommand } from "@common/commands/application-command";

export class CreateTaxCommand extends ApplicationCommand{
	readonly countryId: string;
	 readonly rate: number;
	 readonly validFrom?: Date;
	 readonly validTo?: Date;
	 readonly lang?: string;
	constructor(
		props: CreateTaxCommand,
	) {
		super(props);

		this.countryId = props.countryId;
		this.rate = props.rate;
		this.validFrom = props.validFrom;
		this.validTo = props.validTo;
		this.lang = props.lang;
	}
}
