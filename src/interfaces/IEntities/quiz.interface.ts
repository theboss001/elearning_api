import { QuizTypeEnum, QuizDifficultyEnum, QuizStatusEnum } from '@enums/entities-enums';

export interface IQuiz {
	// Basic Information
	title: string;
	description?: string;
	type: QuizTypeEnum;
	difficultyLevel?: QuizDifficultyEnum;
	status: QuizStatusEnum;

	// Quiz Configuration
	durationMinutes?: number;
	passingScore?: number;
	totalQuestions: number;
	totalPoints: number;
	maxAttempts?: number;

	// Course & Instructor Association
	courseId?: string;
	instructorId?: string;

	// Timing & Scheduling
	availableFrom?: Date;
	availableUntil?: Date;
	isTimed: boolean;
	allowReview: boolean;

	// Question Management
	questions?: IQuizQuestion[];
	questionOrder: 'sequential' | 'random';
	showCorrectAnswers: boolean;
	showExplanations: boolean;

	// Scoring & Grading
	scoringMethod: 'standard' | 'weighted' | 'custom';
	gradeImmediately: boolean;
	requirePassingScore: boolean;

	// Analytics & Statistics
	totalAttempts: number;
	averageScore: number;
	passRate: number;
	completionRate: number;

	// Additional Settings
	instructions?: string;
	timeLimit?: number;
	allowBacktracking: boolean;
	shuffleQuestions: boolean;
	shuffleAnswers: boolean;
	isRandomized: boolean;
	showAnswers: boolean;

	// Metadata
	tags?: string[];
	category?: string;
	metadata?: Record<string, unknown>;
}

export interface IQuizQuestion {
	id: string;
	questionText: string;
	questionType: 'multiple-choice' | 'true-false' | 'fill-blank' | 'essay' | 'matching';
	points: number;
	timeLimit?: number;
	options?: IQuizOption[];
	correctAnswer?: string | string[];
	explanation?: string;
	mediaUrl?: string;
	order: number;
}

export interface IQuizOption {
	id: string;
	text: string;
	isCorrect: boolean;
	order: number;
}
