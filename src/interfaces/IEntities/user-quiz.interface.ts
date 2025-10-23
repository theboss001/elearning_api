export interface IUserQuiz {
	id: string;
	userId: string;
	quizId: string;
	score?: number;
	pointsEarned: number;
	timeTakenMinutes?: number;
	attemptNumber: number;
	isPassed: boolean;
	isCompleted: boolean;
	startedAt?: Date;
	completedAt?: Date;
	answers?: Record<string, unknown>;
}
