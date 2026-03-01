import { Scope, State } from '@app-types/feature-toggle';
import { ApplicationCommand } from '@common/commands/application-command';

export class SetFeatureCommand extends ApplicationCommand {
	readonly key: string;
	readonly scope: Scope;
	readonly state: State;
	readonly enabled: boolean;
	readonly description?: string;
	readonly lang?: string;

	constructor(
		props: SetFeatureCommand,
	) {
		super(props);
		this.key = props.key;
		this.scope = props.scope;
		this.state = props.state;
		this.enabled = props.enabled;
		this.description = props.description;
		this.lang = props.lang;
	}
}
