import {
	FindOptionsWhere,
	FindManyOptions,
	FindOneOptions,
	UpdateResult,
	DeleteResult,
	DeepPartial,
} from 'typeorm';
import { AdministratorEntity, AdminRole, AdminStatus } from '@entities/administrator.entity';
import { PaginationOptions, PaginatedResult } from '../typeorm-repository/typeorm-repository';

export interface AdministratorFilters {
	role?: AdminRole;
	status?: AdminStatus;
	department?: string;
	search?: string;
	hasPermission?: string;
	twoFactorEnabled?: boolean;
	isLocked?: boolean;
	dateFrom?: Date;
	dateTo?: Date;
}

export interface SearchOptions {
	fields?: string[];
	limit?: number;
	offset?: number;
}

export interface AdminStats {
	totalAdmins: number;
	activeAdmins: number;
	superAdmins: number;
	lockedAccounts: number;
}

export interface AdminActivityStats {
	totalLogins: number;
	lastLoginAt?: Date;
	averageSessionTime?: number;
	failedLoginAttempts: number;
}

export interface AdminProfile {
	firstName?: string;
	lastName?: string;
	email?: string;
	department?: string;
	position?: string;
	phoneNumber?: string;
	profilePictureUrl?: string;
	bio?: string;
}

export interface IAdministratorRepository {
	// Base CRUD Operations (inherited from IBaseRepository)
	findAll(
		options?: FindManyOptions<AdministratorEntity> & PaginationOptions,
	): Promise<AdministratorEntity[] | PaginatedResult<AdministratorEntity>>;
	findById(
		id: string,
		options?: FindOneOptions<AdministratorEntity>,
	): Promise<AdministratorEntity | null>;
	findOne(
		criteria: FindOptionsWhere<AdministratorEntity>,
		options?: FindOneOptions<AdministratorEntity>,
	): Promise<AdministratorEntity | null>;
	findBy(
		criteria: FindOptionsWhere<AdministratorEntity>,
		options?: FindManyOptions<AdministratorEntity>,
	): Promise<AdministratorEntity[]>;
	create(entityData: DeepPartial<AdministratorEntity>): Promise<AdministratorEntity>;
	createMany(entitiesData: DeepPartial<AdministratorEntity>[]): Promise<AdministratorEntity[]>;
	updateById(
		id: string,
		updateData: DeepPartial<AdministratorEntity>,
	): Promise<AdministratorEntity | null>;
	updateBy(
		criteria: FindOptionsWhere<AdministratorEntity>,
		updateData: DeepPartial<AdministratorEntity>,
	): Promise<UpdateResult>;
	deleteById(id: string): Promise<DeleteResult>;
	deleteBy(criteria: FindOptionsWhere<AdministratorEntity>): Promise<DeleteResult>;
	softDeleteById(id: string): Promise<UpdateResult>;
	count(criteria?: FindOptionsWhere<AdministratorEntity>): Promise<number>;
	exists(criteria: FindOptionsWhere<AdministratorEntity>): Promise<boolean>;

	// Authentication & Security Methods
	findByEmail(email: string, includePassword?: boolean): Promise<AdministratorEntity | null>;
	findByEmailOrUserName(identifier: string): Promise<AdministratorEntity | null>;
	updateLastLogin(adminId: string, ip?: string): Promise<void>;
	incrementLoginCount(adminId: string): Promise<void>;
	updatePassword(adminId: string, newPassword: string): Promise<void>;
	recordFailedLogin(adminId: string, ip?: string): Promise<void>;
	resetFailedLogins(adminId: string): Promise<void>;
	lockAccount(adminId: string): Promise<void>;
	unlockAccount(adminId: string): Promise<void>;
	enableTwoFactor(adminId: string, secret: string): Promise<void>;
	disableTwoFactor(adminId: string): Promise<void>;
	verifyTwoFactorToken(adminId: string): Promise<void>;

	// Status Management Methods
	updateStatus(adminId: string, status: AdminStatus): Promise<void>;
	activateAdmin(adminId: string): Promise<void>;
	suspendAdmin(adminId: string): Promise<void>;
	deactivateAdmin(adminId: string): Promise<void>;
	markAsFired(adminId: string): Promise<void>;
	markAsDeleted(adminId: string): Promise<void>;
	getActiveAdmins(): Promise<AdministratorEntity[]>;
	getSuspendedAdmins(): Promise<AdministratorEntity[]>;

	// Role & Permission Methods
	updateRole(adminId: string, role: AdminRole): Promise<void>;
	addPermission(adminId: string, permission: string): Promise<void>;
	removePermission(adminId: string, permission: string): Promise<void>;
	setPermissions(adminId: string, permissions: string[]): Promise<void>;
	hasPermission(adminId: string, permission: string): Promise<boolean>;
	hasAnyPermission(adminId: string, permissions: string[]): Promise<boolean>;
	hasAllPermissions(adminId: string, permissions: string[]): Promise<boolean>;
	getAdminsByPermission(permission: string): Promise<AdministratorEntity[]>;

	// Profile & Information Methods
	updateProfile(adminId: string, profileData: Partial<AdminProfile>): Promise<void>;
	updateDepartment(adminId: string, department: string): Promise<void>;
	updatePosition(adminId: string, position: string): Promise<void>;

	// Advanced Query Methods
	findAdminsByRole(role: AdminRole): Promise<AdministratorEntity[]>;
	findAdminsByStatus(status: AdminStatus): Promise<AdministratorEntity[]>;
	findAdminsByDepartment(department: string): Promise<AdministratorEntity[]>;
	findAdminsByDateRange(startDate: Date, endDate: Date): Promise<AdministratorEntity[]>;
	findLockedAccounts(): Promise<AdministratorEntity[]>;
	findExpiredLocks(): Promise<AdministratorEntity[]>;
	searchAdmins(searchTerm: string, options?: SearchOptions): Promise<AdministratorEntity[]>;

	// Analytics & Reporting Methods
	getAdminStats(): Promise<AdminStats>;
	getAdminActivityStats(adminId: string): Promise<AdminActivityStats>;
	getSuperAdmins(): Promise<AdministratorEntity[]>;

	// Bulk Operations Methods
	bulkUpdateStatus(adminIds: string[], status: AdminStatus): Promise<void>;
	bulkUpdateRole(adminIds: string[], role: AdminRole): Promise<void>;
	bulkLockAccounts(adminIds: string[]): Promise<void>;
	bulkUnlockAccounts(adminIds: string[]): Promise<void>;
}
