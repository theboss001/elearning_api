import { ApplicationCommand } from '@common/commands';

export class DeleteTaxCommand extends ApplicationCommand {
	readonly id: string;

	constructor(props: DeleteTaxCommand) {
		super(props);
		this.id = props.id;
	}
}
