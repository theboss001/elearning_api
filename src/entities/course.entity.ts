import { ApplicationEntity } from './application.entity';
import { ICourse } from '@interfaces/index';
import { Column, Entity, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { CourseSupportedLanguageEntity } from './course-supported-language.entity';
import { CourseSubtitleSupportedLanguageEntity } from './course-subtitle-supported-language.entity';
import { CountryCourseEntity } from './country-course.entity';
import { UserCourseEntity } from './user-course.entity';
import { CourseOrderEntity } from './course-order.entity';
import { InstructorEntity } from './instructor.entity';
import { QuizEntity } from './quiz.entity';

@Entity({
	name: 'course',
	comment: 'Any course that can be presented to learners',
})
export class CourseEntity extends ApplicationEntity implements ICourse {
	@Column({ type: 'bigint', nullable: false })
	duration: number;

	@Column({ type: 'text', nullable: false })
	description: string;

	@Column({ type: 'varchar', nullable: false, length: 255 })
	name: string;

	@Column({ name: 'supported_language_id', type: 'uuid', nullable: true })
	supportedLanguageId: string;

	@Column({ name: 'subtitle_language_id', type: 'uuid', nullable: true })
	subtitleLanguageId: string;

	@Column({ name: 'discount_id', nullable: true, type: 'uuid' })
	discountId?: string;

	@Column({ name: 'instructor_id', nullable: true, type: 'uuid' })
	instructorId?: string;

	@ManyToOne(() => InstructorEntity, instructor => instructor.courses, {
		nullable: true,
	})
	@JoinColumn({
		name: 'instructor_id',
		foreignKeyConstraintName: 'fk_course_instructor',
		referencedColumnName: 'id',
	})
	instructor?: InstructorEntity;

	@OneToMany(() => CourseSupportedLanguageEntity, supportedLanguage => supportedLanguage.language)
	supportedLanguages: CourseSupportedLanguageEntity[];

	@OneToMany(() => CourseSubtitleSupportedLanguageEntity, subtitleSupportedLanguage => subtitleSupportedLanguage.course, { nullable: true })
	subtitles: CourseSubtitleSupportedLanguageEntity[];

	@OneToMany(() => CountryCourseEntity, countryCourse => countryCourse.course, {
		nullable: true,
	})
	countries: CourseEntity[];

	@OneToMany(() => UserCourseEntity, course => course.userCourse)
	userCourses: UserCourseEntity[];

	@OneToMany(() => CourseOrderEntity, courseOrder => courseOrder.order, {
		onDelete: 'SET NULL',
		onUpdate: 'CASCADE',
		eager: true,
	})
	orders: CourseOrderEntity[];

	@OneToMany(() => QuizEntity, quiz => quiz.course, {
		nullable: true,
	})
	quizzes?: QuizEntity[];
}
