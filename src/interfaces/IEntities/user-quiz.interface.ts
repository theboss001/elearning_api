export interface IUserQuiz {
	// User and Quiz Association
	userId: string;
	quizId: string;

	// Performance Metrics
	score: number;
	pointsEarned: number;
	timeTakenMinutes: number;
	attemptNumber: number;

	// Status Flags
	isPassed: boolean;
	isCompleted: boolean;

	// Timestamps
	startedAt: Date;
	completedAt: Date;

	// User Responses
	answers: Record<string, unknown>;

	// Additional Metadata
	metadata?: Record<string, any>;
	feedback?: string;
	reviewedAt?: Date;
	reviewedBy?: string;
}
