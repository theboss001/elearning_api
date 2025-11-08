import {
	FindOptionsWhere,
	FindManyOptions,
	FindOneOptions,
	UpdateResult,
	DeleteResult,
	DeepPartial,
} from 'typeorm';
import { ApiKeyEntity, ServiceType } from '@entities/api-key.entity';
import { PaginationOptions, PaginatedResult } from '../typeorm-repository/typeorm-repository';

export interface ApiKeyFilters {
	serviceType?: ServiceType;
	serviceName?: string;
	isActive?: boolean;
	isExpired?: boolean;
	search?: string;
	createdBy?: string;
	dateFrom?: Date;
	dateTo?: Date;
}

export interface ApiKeyStats {
	totalKeys: number;
	activeKeys: number;
	expiredKeys: number;
	byServiceType: Record<ServiceType, number>;
}

export interface ApiKeyUsageStats {
	totalUsage: number;
	lastUsedAt?: Date;
	lastUsedIp?: string;
	isActive: boolean;
	isExpired: boolean;
}

export interface IApiKeyRepository {
	// Base CRUD Operations (inherited from IBaseRepository)
	findAll(
		options?: FindManyOptions<ApiKeyEntity> & PaginationOptions,
	): Promise<ApiKeyEntity[] | PaginatedResult<ApiKeyEntity>>;
	findById(id: string, options?: FindOneOptions<ApiKeyEntity>): Promise<ApiKeyEntity | null>;
	findOne(
		criteria: FindOptionsWhere<ApiKeyEntity>,
		options?: FindOneOptions<ApiKeyEntity>,
	): Promise<ApiKeyEntity | null>;
	findBy(
		criteria: FindOptionsWhere<ApiKeyEntity>,
		options?: FindManyOptions<ApiKeyEntity>,
	): Promise<ApiKeyEntity[]>;
	create(entityData: DeepPartial<ApiKeyEntity>): Promise<ApiKeyEntity>;
	createMany(entitiesData: DeepPartial<ApiKeyEntity>[]): Promise<ApiKeyEntity[]>;
	updateById(id: string, updateData: DeepPartial<ApiKeyEntity>): Promise<ApiKeyEntity | null>;
	updateBy(
		criteria: FindOptionsWhere<ApiKeyEntity>,
		updateData: DeepPartial<ApiKeyEntity>,
	): Promise<UpdateResult>;
	deleteById(id: string): Promise<DeleteResult>;
	deleteBy(criteria: FindOptionsWhere<ApiKeyEntity>): Promise<DeleteResult>;
	softDeleteById(id: string): Promise<UpdateResult>;
	count(criteria?: FindOptionsWhere<ApiKeyEntity>): Promise<number>;
	exists(criteria: FindOptionsWhere<ApiKeyEntity>): Promise<boolean>;

	// API Key Specific Methods
	findByKey(key: string): Promise<ApiKeyEntity | null>;
	findByServiceName(serviceName: string): Promise<ApiKeyEntity[]>;
	findByServiceType(serviceType: ServiceType): Promise<ApiKeyEntity[]>;
	validateKey(key: string): Promise<ApiKeyEntity | null>;
	updateLastUsed(keyId: string, ip?: string): Promise<void>;

	// Status Management Methods
	activateKey(keyId: string): Promise<void>;
	deactivateKey(keyId: string): Promise<void>;
	revokeKey(keyId: string, reason?: string): Promise<void>;
	extendExpiry(keyId: string, newExpiryDate: Date): Promise<void>;

	// Permission Methods
	addPermission(keyId: string, permission: string): Promise<void>;
	removePermission(keyId: string, permission: string): Promise<void>;
	setPermissions(keyId: string, permissions: string[]): Promise<void>;
	hasPermission(keyId: string, permission: string): Promise<boolean>;

	// Query Methods
	findActiveKeys(): Promise<ApiKeyEntity[]>;
	findExpiredKeys(): Promise<ApiKeyEntity[]>;
	findKeysByCreator(creatorId: string): Promise<ApiKeyEntity[]>;
	findExpiringKeys(daysUntilExpiry: number): Promise<ApiKeyEntity[]>;

	// Analytics Methods
	getApiKeyStats(): Promise<ApiKeyStats>;
	getKeyUsageStats(keyId: string): Promise<ApiKeyUsageStats>;
	getMostUsedKeys(limit?: number): Promise<ApiKeyEntity[]>;
	getUnusedKeys(daysSinceLastUse: number): Promise<ApiKeyEntity[]>;

	// Bulk Operations Methods
	bulkActivateKeys(keyIds: string[]): Promise<void>;
	bulkDeactivateKeys(keyIds: string[]): Promise<void>;
	bulkDeleteKeys(keyIds: string[]): Promise<void>;
}
