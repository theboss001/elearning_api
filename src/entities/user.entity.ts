import {
	Entity,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
	Index,
	BeforeInsert,
	BeforeUpdate,
	OneToOne,
	ManyToMany,
	JoinTable,
} from 'typeorm';
import { ApplicationEntity } from './application.entity';
import {
	SchoolLevelEnum,
	UserActivationStatusEnum,
	SubscriptionStatusEnum,
} from '../enums/entities-enums';
import { UserCertificateEntity } from './user-certificate.entity';
import { CertificateEntity } from './certificate.entity';
import { CountryEntity } from './country.entity';
import { UserCourseEntity } from './user-course.entity';
import { OrderEntity } from './order.entity';
import { UserQuizEntity } from './user-quiz.entity';
import { RoleEntity } from './role.entity';
import { AdminRoleEntity } from './admin-role.entity';
import { InstructorProfileEntity } from './instructor-profile.entity';
import { AdminProfileEntity } from './admin-profile.entity';
import * as bcrypt from 'bcrypt';

@Entity({ name: 'user', comment: 'Any user who use the plateform' })
export class UserEntity extends ApplicationEntity {
	// Basic Profile
	@Column({ name: 'first_name', length: 255, type: 'varchar' })
	firstName: string;

	@Column({ name: 'last_name', length: 100, type: 'varchar' })
	lastName: string;

	@Column({ name: 'user_name', length: 25, unique: true })
	@Index()
	userName: string;

	@Column({ length: 255, unique: true })
	@Index()
	email: string;

	@Column({ type: 'varchar', length: 255, select: false })
	password: string;

	@Column({ name: 'date_of_birth', type: 'date' })
	dateOfBirth: string;

	@Column({
		name: 'profile_picture_url',
		type: 'varchar',
		length: 500,
		nullable: true,
	})
	profilePictureUrl?: string;

	@Column({ type: 'text', nullable: true })
	bio?: string;

	@Column({
		name: 'phone_number',
		type: 'varchar',
		length: 20,
		nullable: true,
	})
	phoneNumber?: string;

	@Column({
		name: 'preferred_language',
		type: 'varchar',
		length: 10,
		default: 'en',
	})
	preferredLanguage: string;

	// Location
	@Column({ name: 'country_id', type: 'uuid', nullable: false })
	@Index()
	countryId: string;

	@Column({ type: 'varchar', length: 100, default: 'UTC' })
	timezone: string;

	// Education
	@Column({ name: 'school_level', type: 'enum', enum: SchoolLevelEnum })
	schoolLevel: SchoolLevelEnum;

	// Security & Authentication
	@Column({ name: 'email_verified', type: 'boolean', default: false })
	emailVerified: boolean;

	@Column({
		name: 'email_verified_at',
		type: 'timestamp',
		nullable: true,
	})
	emailVerifiedAt?: Date;

	@Column({ name: 'phone_verified', type: 'boolean', default: false })
	phoneVerified: boolean;

	@Column({ name: 'two_factor_enabled', type: 'boolean', default: false })
	twoFactorEnabled: boolean;

	@Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
	@Index()
	lastLoginAt?: Date;

	@Column({ name: 'login_count', type: 'int', default: 0 })
	loginCount: number;

	@Column({
		name: 'password_changed_at',
		type: 'timestamp',
		nullable: true,
	})
	passwordChangedAt?: Date;

	// Account Status
	@Column({
		name: 'activation_status',
		type: 'enum',
		enum: UserActivationStatusEnum,
		default: UserActivationStatusEnum.ACTIVE,
	})
	@Index()
	activationStatus: UserActivationStatusEnum;

	// Subscription & Access
	@Column({ name: 'subscription_plan_id', type: 'uuid', nullable: true })
	subscriptionPlanId?: string;

	@Column({
		name: 'subscription_status',
		type: 'enum',
		enum: SubscriptionStatusEnum,
		nullable: true,
	})
	subscriptionStatus?: SubscriptionStatusEnum;

	@Column({
		name: 'subscription_start_date',
		type: 'timestamp',
		nullable: true,
	})
	subscriptionStartDate?: Date;

	@Column({
		name: 'subscription_end_date',
		type: 'timestamp',
		nullable: true,
	})
	subscriptionEndDate?: Date;

	// Learning Stats
	@Column({ name: 'total_courses_enrolled', type: 'int', default: 0 })
	totalCoursesEnrolled: number;

	@Column({ name: 'total_courses_completed', type: 'int', default: 0 })
	totalCoursesCompleted: number;

	@Column({ name: 'total_certificates', type: 'int', default: 0 })
	totalCertificates: number;

	@Column({
		name: 'total_learning_hours',
		type: 'decimal',
		precision: 10,
		scale: 2,
		default: 0,
	})
	totalLearningHours: number;

	@Column({
		name: 'average_score',
		type: 'decimal',
		precision: 5,
		scale: 2,
		default: 0,
	})
	averageScore: number;

	// Engagement & Gamification
	@Column({ name: 'last_active_at', type: 'timestamp', nullable: true })
	@Index()
	lastActiveAt?: Date;

	@Column({ name: 'total_points', type: 'int', default: 0 })
	totalPoints: number;

	@Column({ type: 'int', default: 1 })
	level: number;

	@Column({ type: 'int', default: 0 })
	streak: number;

	@Column({ type: 'simple-array', nullable: true })
	badges?: string[];

	// Preferences & Settings
	@Column({
		name: 'notification_preferences',
		type: 'simple-json',
		nullable: true,
	})
	notificationPreferences?: Record<string, boolean>;

	@Column({
		name: 'privacy_settings',
		type: 'simple-json',
		nullable: true,
	})
	privacySettings?: Record<string, boolean>;

	@Column({
		name: 'learning_goals',
		type: 'simple-array',
		nullable: true,
	})
	learningGoals?: string[];

	// Social & Referral
	@Column({
		name: 'referral_code',
		type: 'varchar',
		length: 50,
		unique: true,
		nullable: true,
	})
	referralCode?: string;

	@Column({ name: 'referred_by', type: 'uuid', nullable: true })
	referredBy?: string;

	@Column({ name: 'total_referrals', type: 'int', default: 0 })
	totalReferrals: number;

	// Compliance & Legal
	@Column({ name: 'gdpr_consent', type: 'boolean', default: false })
	gdprConsent: boolean;

	@Column({
		name: 'gdpr_consent_date',
		type: 'timestamp',
		nullable: true,
	})
	gdprConsentDate?: Date;

	@Column({ name: 'marketing_consent', type: 'boolean', default: false })
	marketingConsent: boolean;

	@Column({
		name: 'terms_accepted_at',
		type: 'timestamp',
		nullable: false,
		default: () => 'CURRENT_TIMESTAMP',
	})
	termsAcceptedAt: Date;

	@Column({ name: 'refresh_token', type: 'varchar', nullable: true })
	refreshToken?: string;

	@Column({
		name: 'last_refresh_token_issued_at',
		type: 'timestamp',
		nullable: true,
	})
	lastRefreshTokenIssuedAt?: Date;

	@Column({ name: 'is_revoked', type: 'boolean', default: false })
	isRefreshTokenRevoked: boolean;

	@Column({ name: 'terms_accepted', type: 'boolean', default: false })
	termsAccepted: boolean;

	@ManyToMany(() => RoleEntity, role => role.users, {
		cascade: false,
	})
	@JoinTable({
		name: 'user_roles',
		joinColumn: { name: 'user_id', referencedColumnName: 'id' },
		inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
	})
	roles?: RoleEntity[];

	@ManyToMany(() => AdminRoleEntity, adminRole => adminRole.users, {
		cascade: false,
	})
	adminRoles?: AdminRoleEntity[];

	@OneToOne(() => InstructorProfileEntity, profile => profile.user, {
		nullable: true,
		cascade: true,
	})
	instructorProfile?: InstructorProfileEntity;

	@OneToOne(() => AdminProfileEntity, profile => profile.user, {
		nullable: true,
		cascade: true,
	})
	adminProfile?: AdminProfileEntity;

	@OneToMany(() => UserCertificateEntity, uc => uc.user)
	certificates: CertificateEntity[];

	@ManyToOne(() => CountryEntity, country => country.users)
	@JoinColumn({
		name: 'country_id',
		foreignKeyConstraintName: 'fk_user_country',
		referencedColumnName: 'id',
	})
	country: CountryEntity;

	@OneToMany(() => UserCourseEntity, userCourse => userCourse.user, {
		nullable: true,
	})
	courses?: UserCourseEntity[];

	@OneToMany(() => OrderEntity, order => order.user, {
		nullable: true,
		eager: true,
		onDelete: 'CASCADE',
		onUpdate: 'CASCADE',
	})
	orders?: OrderEntity[];

	@OneToMany(() => UserQuizEntity, userQuiz => userQuiz.user, {
		nullable: true,
	})
	quizResponses?: UserQuizEntity[];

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
	 * Compare plain text password with hashed password
	 * Use this for authentication
	 */
	async comparePassword(plainPassword: string): Promise<boolean> {
		return bcrypt.compare(plainPassword, this.password);
	}

	hasRole(roleName: string): boolean {
		return !!this.roles?.some(role => role.name === roleName);
	}

	hasAdminRole(adminRoleName: string): boolean {
		return !!this.adminRoles?.some(role => role.name === adminRoleName);
	}

	get isActive(): boolean {
		return this.activationStatus === UserActivationStatusEnum.ACTIVE;
	}

	isValidRefreshToken(token: string): boolean {
		return this.refreshToken === token && !this.isRefreshTokenRevoked;
	}

	isRevokedRefreshToken(): boolean {
		return this.isRefreshTokenRevoked;
	}
}
