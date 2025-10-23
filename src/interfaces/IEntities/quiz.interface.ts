import { QuizTypeEnum, QuizDifficultyEnum, QuizStatusEnum } from '@enums/entites-enums';

export interface IQuiz {
	id: string;
	title: string;
	description?: string;
	type: QuizTypeEnum;
	difficultyLevel?: QuizDifficultyEnum;
	status: QuizStatusEnum;
	durationMinutes?: number;
	passingScore?: number;
	totalQuestions: number;
	totalPoints: number;
	isTimed: boolean;
	isRandomized: boolean;
	showAnswers: boolean;
	maxAttempts?: number;
	instructorId?: string;
	courseId?: string;
	metadata?: Record<string, unknown>;
}
