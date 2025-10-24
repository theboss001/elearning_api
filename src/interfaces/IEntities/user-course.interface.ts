export interface IUserCourse {
	// User and Course Association
	userId: string;
	courseId: string;

	// Certificate Association
	certificateId?: string;

	// Enrollment Details
	enrolledAt: Date;
	completedAt?: Date;
	lastAccessedAt?: Date;

	// Progress Tracking
	progressPercentage: number;
	currentLessonId?: string;
	currentModuleId?: string;

	// Completion Status
	isCompleted: boolean;
	isCertified: boolean;
	completionDate?: Date;

	// Learning Analytics
	totalTimeSpent: number;
	totalLessonsCompleted: number;
	totalQuizzesCompleted: number;
	averageQuizScore: number;

	// Access & Permissions
	accessExpiresAt?: Date;
	isActive: boolean;

	// Additional Metadata
	metadata?: Record<string, any>;
	notes?: string;
	rating?: number;
	review?: string;
}
