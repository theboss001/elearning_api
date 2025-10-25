import { LearningStats } from '@repositories/user-repository/user-repository.interface';

export class UpdateUserLearningStatsCommand {
	constructor(
		public readonly userId: string,
		public readonly stats: Partial<LearningStats>,
		public readonly lang?: string,
	) {}
}
