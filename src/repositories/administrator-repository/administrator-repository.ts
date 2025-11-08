import { Repository, In } from 'typeorm';
import { AdministratorEntity, AdminRole, AdminStatus } from '@entities/administrator.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeormRepository } from '@repositories/typeorm-repository';
import {
	IAdministratorRepository,
	SearchOptions,
	AdminStats,
	AdminActivityStats,
	AdminProfile,
} from './administrator-repository.interface';

@Injectable()
export class AdministratorRepository
	extends TypeormRepository<AdministratorEntity>
	implements IAdministratorRepository
{
	constructor(
		@InjectRepository(AdministratorEntity)
		private readonly administratorRepository: Repository<AdministratorEntity>,
	) {
		super(administratorRepository);
	}

	// ==================== Authentication & Security Methods ====================

	async findByEmail(email: string, includePassword = false): Promise<AdministratorEntity | null> {
		const queryBuilder = this.administratorRepository
			.createQueryBuilder('admin')
			.where('admin.email = :email', { email });

		if (includePassword) {
			queryBuilder.addSelect('admin.password');
		}

		return queryBuilder.getOne();
	}

	async findByEmailOrUserName(identifier: string): Promise<AdministratorEntity | null> {
		return this.administratorRepository.findOne({
			where: { email: identifier },
		});
	}

	async updateLastLogin(adminId: string, ip?: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		admin.updateLastLogin(ip);
		await this.administratorRepository.save(admin);
	}

	async incrementLoginCount(_adminId: string): Promise<void> {
		// AdministratorEntity doesn't have loginCount - tracking handled via lastLoginAt
		return;
	}

	async updatePassword(adminId: string, newPassword: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		admin.password = newPassword;
		await this.administratorRepository.save(admin); // Will trigger hashPassword hook
	}

	async recordFailedLogin(adminId: string, _ip?: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		admin.recordFailedLogin();
		await this.administratorRepository.save(admin);
	}

	async resetFailedLogins(adminId: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		admin.resetFailedLogins();
		await this.administratorRepository.save(admin);
	}

	async lockAccount(adminId: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		// Permanent lock - set far future date
		admin.lockedUntil = new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000); // 100 years
		await this.administratorRepository.save(admin);
	}

	async unlockAccount(adminId: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		admin.resetFailedLogins();
		await this.administratorRepository.save(admin);
	}

	async enableTwoFactor(adminId: string, secret: string): Promise<void> {
		await this.administratorRepository.update(adminId, {
			twoFactorEnabled: true,
			twoFactorSecret: secret,
		});
	}

	async disableTwoFactor(adminId: string): Promise<void> {
		await this.administratorRepository.update(adminId, {
			twoFactorEnabled: false,
			twoFactorSecret: null,
		});
	}

	async verifyTwoFactorToken(_adminId: string): Promise<void> {
		// Two-factor verification tracking can be added to entity if needed
		return;
	}

	// ==================== Status Management Methods ====================

	async updateStatus(adminId: string, status: AdminStatus): Promise<void> {
		await this.administratorRepository.update(adminId, { status });
	}

	async activateAdmin(adminId: string): Promise<void> {
		await this.updateStatus(adminId, AdminStatus.ACTIVE);
	}

	async suspendAdmin(adminId: string): Promise<void> {
		await this.updateStatus(adminId, AdminStatus.SUSPENDED);
	}

	async deactivateAdmin(adminId: string): Promise<void> {
		await this.updateStatus(adminId, AdminStatus.INACTIVE);
	}

	async markAsFired(adminId: string): Promise<void> {
		await this.updateStatus(adminId, AdminStatus.FIRED);
	}

	async markAsDeleted(adminId: string): Promise<void> {
		await this.updateStatus(adminId, AdminStatus.DELETED);
	}

	async getActiveAdmins(): Promise<AdministratorEntity[]> {
		return this.administratorRepository.find({
			where: { status: AdminStatus.ACTIVE },
		});
	}

	async getSuspendedAdmins(): Promise<AdministratorEntity[]> {
		return this.administratorRepository.find({
			where: { status: AdminStatus.SUSPENDED },
		});
	}

	// ==================== Role & Permission Methods ====================

	async updateRole(adminId: string, role: AdminRole): Promise<void> {
		await this.administratorRepository.update(adminId, { role });
	}

	async addPermission(adminId: string, permission: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		const permissions = admin.permissions || [];
		if (!permissions.includes(permission)) {
			permissions.push(permission);
			await this.administratorRepository.update(adminId, { permissions });
		}
	}

	async removePermission(adminId: string, permission: string): Promise<void> {
		const admin = await this.findById(adminId);
		if (!admin) return;

		const permissions = (admin.permissions || []).filter(p => p !== permission);
		await this.administratorRepository.update(adminId, { permissions });
	}

	async setPermissions(adminId: string, permissions: string[]): Promise<void> {
		await this.administratorRepository.update(adminId, { permissions });
	}

	async hasPermission(adminId: string, permission: string): Promise<boolean> {
		const admin = await this.findById(adminId);
		if (!admin) return false;
		return admin.hasPermission(permission);
	}

	async hasAnyPermission(adminId: string, permissions: string[]): Promise<boolean> {
		const admin = await this.findById(adminId);
		if (!admin) return false;
		return admin.hasAnyPermission(permissions);
	}

	async hasAllPermissions(adminId: string, permissions: string[]): Promise<boolean> {
		const admin = await this.findById(adminId);
		if (!admin) return false;
		return admin.hasAllPermissions(permissions);
	}

	async getAdminsByPermission(permission: string): Promise<AdministratorEntity[]> {
		return this.administratorRepository
			.createQueryBuilder('admin')
			.where(':permission = ANY(admin.permissions)', { permission })
			.getMany();
	}

	// ==================== Profile & Information Methods ====================

	async updateProfile(adminId: string, profileData: Partial<AdminProfile>): Promise<void> {
		const updateData: Partial<AdministratorEntity> = {};

		if (profileData.firstName) updateData.firstName = profileData.firstName;
		if (profileData.lastName) updateData.lastName = profileData.lastName;
		if (profileData.email) updateData.email = profileData.email;
		if (profileData.department) updateData.department = profileData.department;
		if (profileData.phoneNumber) updateData.phoneNumber = profileData.phoneNumber;
		if (profileData.profilePictureUrl)
			updateData.profilePictureUrl = profileData.profilePictureUrl;

		await this.administratorRepository.update(adminId, updateData);
	}

	async updateDepartment(adminId: string, department: string): Promise<void> {
		await this.administratorRepository.update(adminId, { department });
	}

	async updatePosition(adminId: string, position: string): Promise<void> {
		await this.administratorRepository.update(adminId, { jobTitle: position });
	}

	// ==================== Advanced Query Methods ====================

	async findAdminsByRole(role: AdminRole): Promise<AdministratorEntity[]> {
		return this.administratorRepository.find({
			where: { role },
		});
	}

	async findAdminsByStatus(status: AdminStatus): Promise<AdministratorEntity[]> {
		return this.administratorRepository.find({
			where: { status },
		});
	}

	async findAdminsByDepartment(department: string): Promise<AdministratorEntity[]> {
		return this.administratorRepository.find({
			where: { department },
		});
	}

	async findAdminsByDateRange(startDate: Date, endDate: Date): Promise<AdministratorEntity[]> {
		return this.administratorRepository
			.createQueryBuilder('admin')
			.where('admin.created_at BETWEEN :startDate AND :endDate', { startDate, endDate })
			.getMany();
	}

	async findLockedAccounts(): Promise<AdministratorEntity[]> {
		return this.administratorRepository
			.createQueryBuilder('admin')
			.where('admin.locked_until > :now', { now: new Date() })
			.getMany();
	}

	async findExpiredLocks(): Promise<AdministratorEntity[]> {
		return this.administratorRepository
			.createQueryBuilder('admin')
			.where('admin.locked_until < :now', { now: new Date() })
			.andWhere('admin.locked_until IS NOT NULL')
			.getMany();
	}

	async searchAdmins(
		searchTerm: string,
		options?: SearchOptions,
	): Promise<AdministratorEntity[]> {
		const queryBuilder = this.administratorRepository.createQueryBuilder('admin');

		queryBuilder.where(
			'(admin.first_name ILIKE :search OR admin.last_name ILIKE :search OR admin.email ILIKE :search)',
			{ search: `%${searchTerm}%` },
		);

		if (options?.limit) {
			queryBuilder.take(options.limit);
		}

		if (options?.offset) {
			queryBuilder.skip(options.offset);
		}

		return queryBuilder.getMany();
	}

	// ==================== Analytics & Reporting Methods ====================

	async getAdminStats(): Promise<AdminStats> {
		const totalAdmins = await this.count();
		const activeAdmins = await this.count({ status: AdminStatus.ACTIVE });
		const superAdmins = await this.count({ role: AdminRole.SUPER_ADMIN });
		const lockedAccounts = await this.administratorRepository
			.createQueryBuilder('admin')
			.where('admin.locked_until > :now', { now: new Date() })
			.getCount();

		return {
			totalAdmins,
			activeAdmins,
			superAdmins,
			lockedAccounts,
		};
	}

	async getAdminActivityStats(adminId: string): Promise<AdminActivityStats> {
		const admin = await this.findById(adminId);
		if (!admin) {
			return {
				totalLogins: 0,
				failedLoginAttempts: 0,
			};
		}

		return {
			totalLogins: 0, // loginCount not tracked for admins
			lastLoginAt: admin.lastLoginAt,
			failedLoginAttempts: admin.failedLoginAttempts || 0,
		};
	}

	async getSuperAdmins(): Promise<AdministratorEntity[]> {
		return this.findAdminsByRole(AdminRole.SUPER_ADMIN);
	}

	// ==================== Bulk Operations Methods ====================

	async bulkUpdateStatus(adminIds: string[], status: AdminStatus): Promise<void> {
		await this.administratorRepository.update({ id: In(adminIds) }, { status });
	}

	async bulkUpdateRole(adminIds: string[], role: AdminRole): Promise<void> {
		await this.administratorRepository.update({ id: In(adminIds) }, { role });
	}

	async bulkLockAccounts(adminIds: string[]): Promise<void> {
		const farFuture = new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000); // 100 years
		await this.administratorRepository.update(
			{ id: In(adminIds) },
			{
				lockedUntil: farFuture,
			},
		);
	}

	async bulkUnlockAccounts(adminIds: string[]): Promise<void> {
		await this.administratorRepository.update(
			{ id: In(adminIds) },
			{
				lockedUntil: null,
				failedLoginAttempts: 0,
			},
		);
	}
}
