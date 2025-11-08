import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserEntity } from './user.entity';
import { QuizEntity } from './quiz.entity';

@Entity({
	name: 'user_quiz',
	comment: 'Tracks user responses and scores for quizzes',
})
export class UserQuizEntity extends ApplicationEntity {
	@Column({ name: 'user_id', type: 'uuid', nullable: false })
	userId: string;

	@Column({ name: 'quiz_id', type: 'uuid', nullable: false })
	quizId: string;

	@Column({
		type: 'decimal',
		precision: 5,
		scale: 2,
		nullable: true,
		comment: 'Score achieved (percentage)',
	})
	score: number;

	@Column({ name: 'points_earned', type: 'int', default: 0 })
	pointsEarned: number;

	@Column({
		name: 'time_taken_minutes',
		type: 'int',
		nullable: true,
		comment: 'Time taken to complete in minutes',
	})
	timeTakenMinutes: number;

	@Column({ name: 'attempt_number', type: 'int', default: 1 })
	attemptNumber: number;

	@Column({ name: 'is_passed', type: 'boolean', default: false })
	isPassed: boolean;

	@Column({ name: 'is_completed', type: 'boolean', default: false })
	isCompleted: boolean;

	@Column({ name: 'started_at', type: 'timestamp', nullable: true })
	startedAt: Date;

	@Column({ name: 'completed_at', type: 'timestamp', nullable: true })
	completedAt: Date;

	@Column({
		type: 'simple-json',
		nullable: true,
		comment: 'User answers and detailed results',
	})
	answers: Record<string, unknown>;

	@ManyToOne(() => UserEntity, user => user.quizResponses, {
		nullable: false,
	})
	@JoinColumn({
		name: 'user_id',
		foreignKeyConstraintName: 'fk_user_quiz_user',
		referencedColumnName: 'id',
	})
	user: UserEntity;

	@ManyToOne(() => QuizEntity, quiz => quiz.userResponses, {
		nullable: false,
	})
	@JoinColumn({
		name: 'quiz_id',
		foreignKeyConstraintName: 'fk_user_quiz_quiz',
		referencedColumnName: 'id',
	})
	quiz: QuizEntity;
}
