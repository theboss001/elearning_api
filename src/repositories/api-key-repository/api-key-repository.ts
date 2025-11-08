import { Repository, In, LessThan, MoreThan } from 'typeorm';
import { ApiKeyEntity, ServiceType } from '@entities/api-key.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeormRepository } from '@repositories/typeorm-repository';
import { IApiKeyRepository, ApiKeyStats, ApiKeyUsageStats } from './api-key-repository.interface';

@Injectable()
export class ApiKeyRepository extends TypeormRepository<ApiKeyEntity> implements IApiKeyRepository {
	constructor(
		@InjectRepository(ApiKeyEntity)
		private readonly apiKeyRepository: Repository<ApiKeyEntity>,
	) {
		super(apiKeyRepository);
	}

	// ==================== API Key Specific Methods ====================

	async findByKey(key: string): Promise<ApiKeyEntity | null> {
		return this.apiKeyRepository.findOne({
			where: { key },
		});
	}

	async findByServiceName(serviceName: string): Promise<ApiKeyEntity[]> {
		return this.apiKeyRepository.find({
			where: { name: serviceName },
		});
	}

	async findByServiceType(serviceType: ServiceType): Promise<ApiKeyEntity[]> {
		return this.apiKeyRepository.find({
			where: { serviceType },
		});
	}

	async validateKey(key: string): Promise<ApiKeyEntity | null> {
		const apiKey = await this.findByKey(key);
		if (!apiKey) {
			return null;
		}

		// Check if key is valid
		if (!apiKey.isValid()) {
			return null;
		}

		return apiKey;
	}

	async updateLastUsed(keyId: string, ip?: string): Promise<void> {
		const apiKey = await this.findById(keyId);
		if (!apiKey) return;

		apiKey.updateLastUsed(ip);
		await this.apiKeyRepository.save(apiKey);
	}

	// ==================== Status Management Methods ====================

	async activateKey(keyId: string): Promise<void> {
		await this.apiKeyRepository.update(keyId, { isActive: true });
	}

	async deactivateKey(keyId: string): Promise<void> {
		await this.apiKeyRepository.update(keyId, { isActive: false });
	}

	async revokeKey(keyId: string, _reason?: string): Promise<void> {
		await this.apiKeyRepository.update(keyId, {
			isActive: false,
		});
	}

	async extendExpiry(keyId: string, newExpiryDate: Date): Promise<void> {
		await this.apiKeyRepository.update(keyId, { expiresAt: newExpiryDate });
	}

	// ==================== Permission Methods ====================

	async addPermission(keyId: string, permission: string): Promise<void> {
		const apiKey = await this.findById(keyId);
		if (!apiKey) return;

		const permissions = apiKey.permissions || [];
		if (!permissions.includes(permission)) {
			permissions.push(permission);
			await this.apiKeyRepository.update(keyId, { permissions });
		}
	}

	async removePermission(keyId: string, permission: string): Promise<void> {
		const apiKey = await this.findById(keyId);
		if (!apiKey) return;

		const permissions = (apiKey.permissions || []).filter(p => p !== permission);
		await this.apiKeyRepository.update(keyId, { permissions });
	}

	async setPermissions(keyId: string, permissions: string[]): Promise<void> {
		await this.apiKeyRepository.update(keyId, { permissions });
	}

	async hasPermission(keyId: string, permission: string): Promise<boolean> {
		const apiKey = await this.findById(keyId);
		if (!apiKey) return false;

		return (apiKey.permissions || []).includes(permission);
	}

	// ==================== Query Methods ====================

	async findActiveKeys(): Promise<ApiKeyEntity[]> {
		return this.apiKeyRepository.find({
			where: {
				isActive: true,
				expiresAt: MoreThan(new Date()),
			},
		});
	}

	async findExpiredKeys(): Promise<ApiKeyEntity[]> {
		return this.apiKeyRepository.find({
			where: {
				expiresAt: LessThan(new Date()),
			},
		});
	}

	async findKeysByCreator(creatorId: string): Promise<ApiKeyEntity[]> {
		return this.apiKeyRepository.find({
			where: { createdBy: creatorId },
		});
	}

	async findExpiringKeys(daysUntilExpiry: number): Promise<ApiKeyEntity[]> {
		const targetDate = new Date();
		targetDate.setDate(targetDate.getDate() + daysUntilExpiry);

		return this.apiKeyRepository
			.createQueryBuilder('apiKey')
			.where('apiKey.expires_at <= :targetDate', { targetDate })
			.andWhere('apiKey.expires_at > :now', { now: new Date() })
			.andWhere('apiKey.is_active = :isActive', { isActive: true })
			.getMany();
	}

	// ==================== Analytics Methods ====================

	async getApiKeyStats(): Promise<ApiKeyStats> {
		const totalKeys = await this.count();
		const activeKeys = await this.count({
			isActive: true,
			expiresAt: MoreThan(new Date()),
		});
		const expiredKeys = await this.count({
			expiresAt: LessThan(new Date()),
		});

		// Count by service type
		const byServiceType: Record<ServiceType, number> = {
			[ServiceType.SCHEDULER]: 0,
			[ServiceType.AI_AGENT]: 0,
			[ServiceType.WEBHOOK]: 0,
			[ServiceType.INTEGRATION]: 0,
			[ServiceType.INTERNAL_SERVICE]: 0,
		};

		for (const type of Object.values(ServiceType)) {
			byServiceType[type] = await this.count({ serviceType: type });
		}

		return {
			totalKeys,
			activeKeys,
			expiredKeys,
			byServiceType,
		};
	}

	async getKeyUsageStats(keyId: string): Promise<ApiKeyUsageStats> {
		const apiKey = await this.findById(keyId);
		if (!apiKey) {
			return {
				totalUsage: 0,
				isActive: false,
				isExpired: true,
			};
		}

		return {
			totalUsage: 0, // usageCount not tracked in entity
			lastUsedAt: apiKey.lastUsedAt,
			lastUsedIp: apiKey.lastUsedIp,
			isActive: apiKey.isActive,
			isExpired: !apiKey.isValid(),
		};
	}

	async getMostUsedKeys(limit = 10): Promise<ApiKeyEntity[]> {
		return this.apiKeyRepository
			.createQueryBuilder('apiKey')
			.orderBy('apiKey.last_used_at', 'DESC')
			.take(limit)
			.getMany();
	}

	async getUnusedKeys(daysSinceLastUse: number): Promise<ApiKeyEntity[]> {
		const cutoffDate = new Date();
		cutoffDate.setDate(cutoffDate.getDate() - daysSinceLastUse);

		return this.apiKeyRepository
			.createQueryBuilder('apiKey')
			.where('apiKey.last_used_at < :cutoffDate', { cutoffDate })
			.orWhere('apiKey.last_used_at IS NULL')
			.getMany();
	}

	// ==================== Bulk Operations Methods ====================

	async bulkActivateKeys(keyIds: string[]): Promise<void> {
		await this.apiKeyRepository.update({ id: In(keyIds) }, { isActive: true });
	}

	async bulkDeactivateKeys(keyIds: string[]): Promise<void> {
		await this.apiKeyRepository.update({ id: In(keyIds) }, { isActive: false });
	}

	async bulkDeleteKeys(keyIds: string[]): Promise<void> {
		await this.apiKeyRepository.delete({ id: In(keyIds) });
	}
}
