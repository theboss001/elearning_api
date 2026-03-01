import { LearningStats } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';
import { ApplicationCommand, CommandProps } from '@common/commands/application-command';

export class UpdateUserLearningStatsCommand extends ApplicationCommand {
	readonly userId: string;
	readonly stats: Partial<LearningStats>;
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: UpdateUserLearningStatsCommand,
	) {
		super(props);
		this.userId = props.userId;
		this.stats = props.stats;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
