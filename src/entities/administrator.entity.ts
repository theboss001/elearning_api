import { Entity, Column, Index, BeforeInsert, BeforeUpdate } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import * as bcrypt from 'bcrypt';

/**
 * Administrator roles for internal staff
 */
export enum AdminRole {
	ADMIN = 'ADMIN',
	SUPER_ADMIN = 'SUPER_ADMIN',
}

/**
 * Administrator status
 */
export enum AdminStatus {
	ACTIVE = 'ACTIVE',
	INACTIVE = 'INACTIVE',
	SUSPENDED = 'SUSPENDED',
	DELETED = 'DELETED',
	FIRED = 'FIRED',
}

/**
 * Administrator Entity
 *
 * Represents internal administrators/staff members who manage the platform.
 * Separate from regular users and instructors.
 */
@Entity({
	name: 'administrator',
	comment: 'Internal administrators and staff',
})
@Index(['email'], { unique: true })
export class AdministratorEntity extends ApplicationEntity {
	@Column({ name: 'first_name', length: 255, type: 'varchar' })
	firstName: string;

	@Column({ name: 'last_name', length: 255, type: 'varchar' })
	lastName: string;

	@Column({ length: 255, unique: true })
	email: string;

	@Column({ type: 'varchar', length: 255, select: false })
	password: string;

	@Column({ type: 'enum', enum: AdminRole, default: AdminRole.ADMIN })
	role: AdminRole;

	@Column({ type: 'enum', enum: AdminStatus, default: AdminStatus.ACTIVE })
	status: AdminStatus;

	@Column({ type: 'simple-array', default: '' })
	permissions: string[];

	@Column({ name: 'email_verified', type: 'boolean', default: false })
	emailVerified: boolean;

	@Column({ name: 'email_verified_at', type: 'timestamp', nullable: true })
	emailVerifiedAt?: Date;

	@Column({ name: 'two_factor_enabled', type: 'boolean', default: false })
	twoFactorEnabled: boolean;

	@Column({
		name: 'two_factor_secret',
		type: 'varchar',
		length: 255,
		nullable: true,
		select: false,
	})
	twoFactorSecret?: string;

	@Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
	lastLoginAt?: Date;

	@Column({ name: 'last_login_ip', type: 'varchar', length: 45, nullable: true })
	lastLoginIp?: string;

	@Column({ name: 'failed_login_attempts', type: 'int', default: 0 })
	failedLoginAttempts: number;

	@Column({ name: 'locked_until', type: 'timestamp', nullable: true })
	lockedUntil?: Date;

	@Column({ name: 'phone_number', type: 'varchar', length: 20, nullable: true })
	phoneNumber?: string;

	@Column({ name: 'profile_picture_url', type: 'varchar', length: 500, nullable: true })
	profilePictureUrl?: string;

	@Column({ name: 'department', type: 'varchar', length: 100, nullable: true })
	department?: string;

	@Column({ name: 'job_title', type: 'varchar', length: 100, nullable: true })
	jobTitle?: string;

	@Column({ type: 'jsonb', nullable: true })
	metadata?: Record<string, unknown>;

	/**
	 * Computed full name
	 */
	get fullName(): string {
		return `${this.firstName} ${this.lastName}`;
	}

	/**
	 * Check if administrator is super admin
	 */
	get isSuperAdmin(): boolean {
		return this.role === AdminRole.SUPER_ADMIN;
	}

	/**
	 * Check if account is locked
	 */
	get isLocked(): boolean {
		if (!this.lockedUntil) {
			return false;
		}
		return this.lockedUntil > new Date();
	}

	/**
	 * Check if administrator is active
	 */
	get isActive(): boolean {
		return this.status === AdminStatus.ACTIVE && !this.isLocked;
	}

	/**
	 * Hash password before insert or update
	 */
	@BeforeInsert()
	@BeforeUpdate()
	async hashPassword() {
		// Only hash if password exists and is not already hashed
		if (this.password && !this.password.startsWith('$2')) {
			const saltRounds = 12; // Higher than users for extra security
			this.password = await bcrypt.hash(this.password, saltRounds);
		}
	}

	/**
	 * Compare plain text password with hashed password
	 */
	async comparePassword(plainPassword: string): Promise<boolean> {
		return bcrypt.compare(plainPassword, this.password);
	}

	/**
	 * Check if admin has specific permission
	 */
	hasPermission(permission: string): boolean {
		// Super admin has all permissions
		if (this.isSuperAdmin) {
			return true;
		}

		return this.permissions.includes(permission);
	}

	/**
	 * Check if admin has any of the specified permissions
	 */
	hasAnyPermission(permissions: string[]): boolean {
		if (this.isSuperAdmin) {
			return true;
		}

		return permissions.some(permission => this.permissions.includes(permission));
	}

	/**
	 * Check if admin has all specified permissions
	 */
	hasAllPermissions(permissions: string[]): boolean {
		if (this.isSuperAdmin) {
			return true;
		}

		return permissions.every(permission => this.permissions.includes(permission));
	}

	/**
	 * Record failed login attempt
	 */
	recordFailedLogin(): void {
		this.failedLoginAttempts += 1;

		// Lock account after 5 failed attempts for 30 minutes
		if (this.failedLoginAttempts >= 5) {
			this.lockedUntil = new Date(Date.now() + 30 * 60 * 1000);
		}
	}

	/**
	 * Reset failed login attempts
	 */
	resetFailedLogins(): void {
		this.failedLoginAttempts = 0;
		this.lockedUntil = null;
	}

	/**
	 * Update last login information
	 */
	updateLastLogin(ip?: string): void {
		this.lastLoginAt = new Date();
		if (ip) {
			this.lastLoginIp = ip;
		}
		this.resetFailedLogins();
	}
}
