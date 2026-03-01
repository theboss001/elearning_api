import { ApplicationEntity } from './application.entity';
import { Column, Entity, OneToMany, ManyToOne, JoinColumn, Index } from 'typeorm';
import { CourseSupportedLanguageEntity } from './course-supported-language.entity';
import { CourseSubtitleSupportedLanguageEntity } from './course-subtitle-supported-language.entity';
import { CountryCourseEntity } from './country-course.entity';
import { UserCourseEntity } from './user-course.entity';
import { CourseOrderEntity } from './course-order.entity';
import { InstructorProfileEntity } from './instructor-profile.entity';
import { QuizEntity } from './quiz.entity';
import { CourseStatusEnum, CourseLevelEnum, CourseAccessTypeEnum } from '../enums/entities-enums';

@Entity({
	name: 'course',
	comment: 'Any course that can be presented to learners',
})
export class CourseEntity extends ApplicationEntity {
	// Basic Information
	@Column({ type: 'varchar', nullable: false, length: 255 })
	name: string;

	@Column({ type: 'varchar', length: 500, nullable: false, unique: true })
	@Index()
	slug: string;

	@Column({ type: 'text', nullable: false })
	description: string;

	@Column({
		name: 'short_description',
		type: 'varchar',
		length: 500,
		nullable: true,
	})
	shortDescription?: string;

	// Pricing & Revenue
	@Column({
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: false,
		default: 0,
	})
	price: number;

	@Column({ type: 'varchar', length: 10, default: 'USD' })
	currency: string;

	@Column({
		name: 'sale_price',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	salePrice?: number;

	@Column({ name: 'is_free', type: 'boolean', default: false })
	@Index()
	isFree: boolean;

	// Status & Visibility
	@Column({
		type: 'enum',
		enum: CourseStatusEnum,
		default: CourseStatusEnum.DRAFT,
	})
	@Index()
	status: CourseStatusEnum;

	@Column({ name: 'is_published', type: 'boolean', default: false })
	@Index()
	isPublished: boolean;

	@Column({ name: 'published_at', type: 'timestamp', nullable: true })
	publishedAt?: Date;

	@Column({ name: 'archived_at', type: 'timestamp', nullable: true })
	archivedAt?: Date;

	// Content & Structure
	@Column({
		type: 'enum',
		enum: CourseLevelEnum,
		default: CourseLevelEnum.ALL_LEVELS,
	})
	@Index()
	level: CourseLevelEnum;

	@Column({
		type: 'bigint',
		nullable: false,
		comment: 'Duration in seconds',
	})
	duration: number;

	@Column({ name: 'total_lessons', type: 'int', default: 0 })
	totalLessons: number;

	@Column({ name: 'total_sections', type: 'int', default: 0 })
	totalSections: number;

	@Column({
		name: 'video_url',
		type: 'varchar',
		length: 500,
		nullable: true,
	})
	videoUrl?: string;

	@Column({
		name: 'thumbnail_url',
		type: 'varchar',
		length: 500,
		nullable: false,
	})
	thumbnailUrl: string;

	@Column({
		name: 'preview_url',
		type: 'varchar',
		length: 500,
		nullable: true,
	})
	previewUrl?: string;

	// Engagement & Performance
	@Column({ name: 'enrollment_count', type: 'int', default: 0 })
	enrollmentCount: number;

	@Column({ name: 'active_students', type: 'int', default: 0 })
	activeStudents: number;

	@Column({
		name: 'completion_rate',
		type: 'decimal',
		precision: 5,
		scale: 2,
		default: 0,
	})
	completionRate: number;

	@Column({
		name: 'average_rating',
		type: 'decimal',
		precision: 3,
		scale: 2,
		default: 0,
	})
	averageRating: number;

	@Column({ name: 'total_reviews', type: 'int', default: 0 })
	totalReviews: number;

	@Column({
		name: 'total_revenue',
		type: 'decimal',
		precision: 12,
		scale: 2,
		default: 0,
	})
	totalRevenue: number;

	// SEO & Discovery
	@Column({ type: 'simple-array', nullable: true })
	tags?: string[];

	@Column({ type: 'varchar', length: 100, nullable: true })
	@Index()
	category?: string;

	@Column({ type: 'varchar', length: 100, nullable: true })
	subcategory?: string;

	@Column({
		name: 'meta_title',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	metaTitle?: string;

	@Column({ name: 'meta_description', type: 'text', nullable: true })
	metaDescription?: string;

	@Column({ type: 'simple-array', nullable: true })
	keywords?: string[];

	// Requirements & Outcomes
	@Column({ type: 'simple-array', nullable: true })
	requirements?: string[];

	@Column({
		name: 'what_you_will_learn',
		type: 'simple-array',
		nullable: true,
	})
	whatYouWillLearn?: string[];

	@Column({
		name: 'target_audience',
		type: 'simple-array',
		nullable: true,
	})
	targetAudience?: string[];

	// Certificates & Completion
	@Column({ name: 'has_certificate', type: 'boolean', default: false })
	hasCertificate: boolean;

	@Column({ name: 'certificate_id', type: 'uuid', nullable: true })
	certificateId?: string;

	// Access Control
	@Column({
		name: 'access_type',
		type: 'enum',
		enum: CourseAccessTypeEnum,
		default: CourseAccessTypeEnum.LIFETIME,
	})
	accessType: CourseAccessTypeEnum;

	@Column({
		name: 'access_duration',
		type: 'int',
		nullable: true,
		comment: 'Days of access for time-limited courses',
	})
	accessDuration?: number;

	@Column({ name: 'requires_approval', type: 'boolean', default: false })
	requiresApproval: boolean;

	@Column({ name: 'max_students', type: 'int', nullable: true })
	maxStudents?: number;

	// Quality & Compliance
	@Column({
		name: 'quality_score',
		type: 'decimal',
		precision: 5,
		scale: 2,
		nullable: true,
	})
	qualityScore?: number;

	@Column({ name: 'last_reviewed_at', type: 'timestamp', nullable: true })
	lastReviewedAt?: Date;

	@Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
	reviewedBy?: string;

	// Language & Localization
	@Column({
		name: 'default_language',
		type: 'varchar',
		length: 10,
		default: 'en',
	})
	defaultLanguage: string;

	@Column({
		name: 'available_languages',
		type: 'simple-array',
		nullable: true,
	})
	availableLanguages?: string[];

	// Legacy Fields (kept for backward compatibility)
	@Column({ name: 'supported_language_id', type: 'uuid', nullable: true })
	supportedLanguageId: string;

	@Column({ name: 'subtitle_language_id', type: 'uuid', nullable: true })
	subtitleLanguageId: string;

	@Column({ name: 'discount_id', nullable: true, type: 'uuid' })
	discountId?: string;

	@Column({ name: 'instructor_profile_id', nullable: true, type: 'uuid' })
	@Index()
	instructorProfileId?: string;

	@ManyToOne(() => InstructorProfileEntity, instructorProfile => instructorProfile.courses, {
		nullable: true,
	})
	@JoinColumn({
		name: 'instructor_profile_id',
		foreignKeyConstraintName: 'fk_course_instructor_profile',
		referencedColumnName: 'id',
	})
	instructorProfile?: InstructorProfileEntity;

	@OneToMany(() => CourseSupportedLanguageEntity, supportedLanguage => supportedLanguage.language)
	supportedLanguages: CourseSupportedLanguageEntity[];

	@OneToMany(
		() => CourseSubtitleSupportedLanguageEntity,
		subtitleSupportedLanguage => subtitleSupportedLanguage.course,
		{ nullable: true },
	)
	subtitles: CourseSubtitleSupportedLanguageEntity[];

	@OneToMany(() => CountryCourseEntity, countryCourse => countryCourse.course, {
		nullable: true,
	})
	countries: CountryCourseEntity[];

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
