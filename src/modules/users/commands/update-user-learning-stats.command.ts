import { LearningStats } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';

export class UpdateUserLearningStatsCommand {
	constructor(
		public readonly userId: string,
		public readonly stats: Partial<LearningStats>,
		public readonly lang?: string,
		public readonly authContext?: AuthContext,
	) {}
}
