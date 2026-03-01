import { ApplicationCommand } from '@common/commands/application-command';

export class UpdateTaxCommand extends ApplicationCommand {
	readonly id: string;
	readonly rate?: number;
	readonly validFrom?: Date;
	readonly validTo?: Date;

	constructor(
		props: UpdateTaxCommand,
	) {
		super(props);
		this.id = props.id;
		this.rate = props.rate;
		this.validFrom = props.validFrom;
		this.validTo = props.validTo;
	}
}
