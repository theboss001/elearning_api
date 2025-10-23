import {
	Entity,
	Column,
	OneToOne,
	OneToMany,
	ManyToMany,
	JoinColumn,
	JoinTable,
	ManyToOne,
	AfterLoad,
	BeforeInsert,
	BeforeUpdate,
	Index,
} from 'typeorm';
import { ApplicationEntity } from './application.entity';
import {
	InstructorAvailabilityStatusEnum,
	InstructorVerificationStatusEnum,
	InstructorStatusEnum,
	InstructorEducationLevelEnum,
} from '@enums/entites-enums';
import { UserEntity } from './user.entity';
import { CourseEntity } from './course.entity';
import { CountryEntity } from './country.entity';
import { SupportedLanguageEntity } from './supported-language.entity';
import { BadgeEntity } from './badge.entity';
import { QuizEntity } from './quiz.entity';
import { AccountEntity } from './account.entity';
import { IInstructor } from '@interfaces/index';
import * as bcrypt from 'bcrypt';
@Entity({
	name: 'instructor',
	comment: 'Instructors who create and deliver educational content',
})
export class InstructorEntity extends ApplicationEntity implements IInstructor {
	@Column({ type: 'int', nullable: true, default: 0, select: false })
	followersCount?: number;

	@Column({ length: 255, type: 'varchar', nullable: false })
	password: string;

	@Column({
		name: 'instructor_code',
		type: 'varchar',
		length: 50,
		nullable: true,
		unique: true,
	})
	@Index()
	instructorCode?: string;

	@Column({ name: 'first_name', type: 'varchar', length: 100, nullable: false })
	firstName: string;

	@Column({ name: 'last_name', type: 'varchar', length: 100, nullable: false })
	lastName: string;

	@Column({ type: 'varchar', length: 255, nullable: true, select: false })
	fullName?: string;

	@Column({ type: 'text', nullable: true })
	bio?: string;

	@Column({
		name: 'profile_picture_url',
		type: 'varchar',
		length: 500,
		nullable: false,
	})
	profilePictureUrl: string;

	@Column({
		name: 'expertise_area',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	expertiseArea: string;

	@Column({ type: 'simple-array', nullable: false })
	specializations: string[];

	@Column({ name: 'country_id', type: 'uuid', nullable: false })
	@Index()
	countryId: string;

	@Column({
		name: 'education_level',
		type: 'enum',
		enum: InstructorEducationLevelEnum,
		nullable: false,
	})
	educationLevel: InstructorEducationLevelEnum;

	@Column({ type: 'simple-array', nullable: false })
	certifications: string[];

	@Column({ name: 'experience_year', type: 'int', nullable: false, default: 0 })
	experienceYear: number;

	@Column({ type: 'varchar', length: 100, nullable: true })
	timezone: string;

	@Column({ name: 'total_courses', type: 'int', default: 0 })
	totalCourses: number;

	@Column({ name: 'published_courses', type: 'int', default: 0 })
	publishedCourses: number;

	@Column({ name: 'draft_courses', type: 'int', default: 0 })
	draftCourses: number;

	@Column({ name: 'total_students', type: 'int', default: 0 })
	totalStudents: number;

	@Column({
		name: 'average_course_rating',
		type: 'decimal',
		precision: 3,
		scale: 2,
		nullable: true,
		default: 0,
	})
	averageCourseRating: number;

	@Column({ name: 'total_reviews', type: 'int', default: 0 })
	totalReviews: number;

	@Column({ name: 'teaching_style', type: 'text', nullable: true })
	teachingStyle: string;

	@Column({
		name: 'content_format_preferences',
		type: 'simple-array',
		nullable: true,
	})
	contentFormatPreferences: string[];

	@Column({
		name: 'availability_status',
		type: 'enum',
		enum: InstructorAvailabilityStatusEnum,
		default: InstructorAvailabilityStatusEnum.PENDING_VERIFICATION,
	})
	availabilityStatus: InstructorAvailabilityStatusEnum;

	@Column({
		name: 'verification_status',
		type: 'enum',
		enum: InstructorVerificationStatusEnum,
		default: InstructorVerificationStatusEnum.PENDING,
	})
	@Index()
	verificationStatus: InstructorVerificationStatusEnum;

	@Column({
		name: 'response_rate',
		type: 'decimal',
		precision: 5,
		scale: 2,
		nullable: true,
		default: 0,
	})
	responseRate: number;

	@Column({
		name: 'average_response_time',
		type: 'int',
		nullable: true,
		comment: 'Average response time in minutes',
	})
	averageResponseTime: number;

	@Column({ name: 'social_links', type: 'simple-json', nullable: true })
	socialLinks: Record<string, string>;

	@Column({
		name: 'contact_email',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	contactEmail: string;

	@Column({ type: 'varchar', length: 500, nullable: true })
	website: string;

	@Column({
		type: 'decimal',
		precision: 12,
		scale: 2,
		default: 0,
		comment: 'Total lifetime revenue',
	})
	revenue: number;

	@Column({
		name: 'monthly_earnings',
		type: 'decimal',
		precision: 12,
		scale: 2,
		default: 0,
	})
	monthlyEarnings: number;

	@Column({
		name: 'payout_account_id',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	payoutAccountId: string;

	@Column({
		name: 'commission_rate',
		type: 'decimal',
		precision: 5,
		scale: 2,
		default: 30,
		comment: 'Platform commission percentage',
	})
	commissionRate: number;

	@Column({ name: 'last_payout_at', type: 'timestamp', nullable: true })
	lastPayoutAt: Date;

	@Column({ name: 'lifetime_enrollments', type: 'int', default: 0 })
	lifetimeEnrollments: number;

	@Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
	lastLoginAt: Date;

	@Column({
		type: 'enum',
		enum: InstructorStatusEnum,
		default: InstructorStatusEnum.ACTIVE,
	})
	status: InstructorStatusEnum;

	@Column({
		name: 'suspension_reason',
		type: 'text',
		nullable: true,
	})
	suspensionReason: string;

	@Column({ name: 'created_by', type: 'uuid', nullable: true })
	createdBy: string;

	@Column({ type: 'text', nullable: true })
	notes: string;

	@Column({
		name: 'avg_course_completion_rate',
		type: 'decimal',
		precision: 5,
		scale: 2,
		nullable: true,
		default: 0,
	})
	avgCourseCompletionRate: number;

	@Column({ type: 'boolean', default: false })
	featured: boolean;

	@Column({
		name: 'ai_quality_score',
		type: 'decimal',
		precision: 5,
		scale: 2,
		nullable: true,
	})
	aiQualityScore: number;

	@Column({ name: 'onboarding_completed', type: 'boolean', default: false })
	onboardingCompleted: boolean;

	@OneToOne(() => UserEntity, { nullable: false })
	@JoinColumn({
		name: 'user_id',
		foreignKeyConstraintName: 'fk_instructor_user',
		referencedColumnName: 'id',
	})
	user: UserEntity;

	@OneToOne(() => AccountEntity, account => account.instructor, { nullable: true })
	account?: AccountEntity;

	@ManyToOne(() => CountryEntity, country => country.instructors, {
		nullable: true,
	})
	@JoinColumn({
		name: 'country_id',
		foreignKeyConstraintName: 'fk_instructor_country',
		referencedColumnName: 'id',
	})
	country: CountryEntity;

	@OneToMany(() => CourseEntity, course => course.instructor, {
		nullable: true,
	})
	courses: CourseEntity[];

	@ManyToMany(() => SupportedLanguageEntity, { nullable: true })
	@JoinTable({
		name: 'instructor_languages',
		joinColumn: {
			name: 'instructor_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'language_id',
			referencedColumnName: 'id',
		},
	})
	languages: SupportedLanguageEntity[];

	@ManyToMany(() => BadgeEntity, badge => badge.instructors, { nullable: true })
	badges?: BadgeEntity[];

	@OneToMany(() => QuizEntity, quiz => quiz.createdByInstructor, {
		nullable: true,
	})
	quizzes?: QuizEntity[];

	@ManyToMany(() => UserEntity, { nullable: true })
	@JoinTable({
		name: 'instructor_students',
		joinColumn: {
			name: 'instructor_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'student_id',
			referencedColumnName: 'id',
		},
	})
	students: UserEntity[];

	@ManyToMany(() => UserEntity, { nullable: true })
	@JoinTable({
		name: 'instructor_followers',
		joinColumn: {
			name: 'instructor_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'follower_id',
			referencedColumnName: 'id',
		},
	})
	followers?: UserEntity[];

	/**
	 * Hash password before inserting or updating
	 * This ensures passwords are never stored in plaintext
	 */
	@BeforeInsert()
	@BeforeUpdate()
	async hashPassword() {
		// Only hash if password exists and is not already hashed
		// Bcrypt hashes always start with '$2a$', '$2b$', or '$2y$'
		if (this.password && !this.password.startsWith('$2')) {
			const saltRounds = 10;
			this.password = await bcrypt.hash(this.password, saltRounds);
		}
	}

	/**
	 * Set computed properties after loading from database
	 */
	@AfterLoad()
	setComputedProperties() {
		// Set full name
		this.fullName = `${this.firstName} ${this.lastName}`;

		// Count followers
		if (this.followers) {
			this.followersCount = this.followers.length;
		}
	}

	/**
	 * Compare plain text password with hashed password
	 * Use this for authentication
	 */
	async comparePassword(plainPassword: string): Promise<boolean> {
		return bcrypt.compare(plainPassword, this.password);
	}
}
