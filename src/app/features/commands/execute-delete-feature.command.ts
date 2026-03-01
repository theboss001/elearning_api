import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class DeleteFeatureCommand extends ApplicationCommand {
	constructor(
		props: DeleteFeatureCommand,
	) {
		super(props);
		this.key = props.key;
		this.lang = props.lang;
	}

	readonly key: string;
	readonly lang?: string;
}
