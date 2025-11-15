import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { QuizTypeEnum, QuizDifficultyEnum, QuizStatusEnum } from '../enums/entities-enums';
import { InstructorProfileEntity } from './instructor-profile.entity';
import { UserQuizEntity } from './user-quiz.entity';
import { CourseEntity } from './course.entity';

@Entity({
	name: 'quiz',
	comment: 'Quizzes for evaluating instructors and users',
})
export class QuizEntity extends ApplicationEntity {
	@Column({ type: 'varchar', length: 255, nullable: false })
	title: string;

	@Column({ type: 'text', nullable: true })
	description: string;

	@Column({
		name: 'quiz_type',
		type: 'enum',
		enum: QuizTypeEnum,
		nullable: false,
	})
	type: QuizTypeEnum;

	@Column({
		name: 'difficulty_level',
		type: 'enum',
		enum: QuizDifficultyEnum,
		nullable: true,
	})
	difficultyLevel: QuizDifficultyEnum;

	@Column({
		type: 'enum',
		enum: QuizStatusEnum,
		default: QuizStatusEnum.DRAFT,
	})
	status: QuizStatusEnum;

	@Column({
		name: 'duration_minutes',
		type: 'int',
		nullable: true,
		comment: 'Quiz duration in minutes',
	})
	durationMinutes: number;

	@Column({
		name: 'passing_score',
		type: 'decimal',
		precision: 5,
		scale: 2,
		nullable: true,
		comment: 'Minimum score to pass (percentage)',
	})
	passingScore: number;

	@Column({ name: 'total_questions', type: 'int', default: 0 })
	totalQuestions: number;

	@Column({ name: 'total_points', type: 'int', default: 0 })
	totalPoints: number;

	@Column({ name: 'is_timed', type: 'boolean', default: false })
	isTimed: boolean;

	@Column({
		name: 'is_randomized',
		type: 'boolean',
		default: false,
		comment: 'Randomize question order',
	})
	isRandomized: boolean;

	@Column({
		name: 'show_answers',
		type: 'boolean',
		default: true,
		comment: 'Show correct answers after completion',
	})
	showAnswers: boolean;

	@Column({
		name: 'max_attempts',
		type: 'int',
		nullable: true,
		comment: 'Maximum number of attempts allowed',
	})
	maxAttempts: number;

	@Column({
		name: 'instructor_profile_id',
		type: 'uuid',
		nullable: true,
		comment: 'Instructor who created the quiz',
	})
	instructorProfileId?: string;

	@Column({
		name: 'course_id',
		type: 'uuid',
		nullable: true,
		comment: 'Course this quiz belongs to (optional for instructor evaluations)',
	})
	courseId?: string;

	@Column({
		type: 'simple-json',
		nullable: true,
		comment: 'Additional metadata',
	})
	metadata?: Record<string, unknown>;

	@ManyToOne(() => InstructorProfileEntity, instructorProfile => instructorProfile.quizzes, {
		nullable: true,
	})
	@JoinColumn({
		name: 'instructor_profile_id',
		foreignKeyConstraintName: 'fk_quiz_instructor_profile',
		referencedColumnName: 'id',
	})
	createdByInstructorProfile?: InstructorProfileEntity;

	@ManyToOne(() => CourseEntity, course => course.quizzes, {
		nullable: true,
	})
	@JoinColumn({
		name: 'course_id',
		foreignKeyConstraintName: 'fk_quiz_course',
		referencedColumnName: 'id',
	})
	course?: CourseEntity;

	@OneToMany(() => UserQuizEntity, userQuiz => userQuiz.quiz, {
		nullable: true,
	})
	userResponses?: UserQuizEntity[];
}
