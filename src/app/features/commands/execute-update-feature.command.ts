import { Scope, State, FeatureType } from '@app-types/feature-toggle';
import { ApplicationCommand } from '@common/commands/application-command';

export class UpdateFeatureCommand extends ApplicationCommand {
	readonly key: string;
	readonly payload: Partial<{
		scope: Scope;
		state: State;
		type: FeatureType;
		enabled: boolean;
		description: string;
	}>;
	readonly lang?: string;

	constructor(
		props: UpdateFeatureCommand,
	) {
		super(props);
		this.key = props.key;
		this.payload = props.payload;
		this.lang = props.lang;
	}
}
