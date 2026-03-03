import { Entity, Column, Index, BeforeInsert } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import * as crypto from 'crypto';

/**
 * Service types that can use API keys
 */
export enum ServiceType {
	SCHEDULER = 'SCHEDULER',
	AI_AGENT = 'AI_AGENT',
	WEBHOOK = 'WEBHOOK',
	INTEGRATION = 'INTEGRATION',
	INTERNAL_SERVICE = 'INTERNAL_SERVICE',
}

/**
 * API Key Entity
 *
 * Stores API keys for external services, schedulers, agents, and integrations.
 * Used by ApiKeyGuard for service authentication.
 */
@Entity({
	name: 'api_key',
	comment: 'API keys for service authentication',
})
@Index(['key'], { unique: true })
@Index(['serviceType'])
export class ApiKeyEntity extends ApplicationEntity {
	@Column({ type: 'varchar', length: 64, unique: true })
	key: string;

	@Column({ type: 'varchar', length: 255 })
	name: string;

	@Column({ type: 'text', nullable: true })
	description?: string;

	@Column({ name: 'service_type', type: 'enum', enum: ServiceType })
	serviceType: ServiceType;

	@Column({ type: 'simple-array', default: '' })
	permissions: string[];

	@Column({ name: 'is_active', type: 'boolean', default: true })
	isActive: boolean;

	@Column({ name: 'expires_at', type: 'timestamp', nullable: true })
	expiresAt?: Date;

	@Column({ name: 'last_used_at', type: 'timestamp', nullable: true })
	lastUsedAt?: Date;

	@Column({
		name: 'last_used_ip',
		type: 'varchar',
		length: 45,
		nullable: true,
	})
	lastUsedIp?: string;

	@Column({ name: 'created_by', type: 'uuid', nullable: true })
	createdBy?: string;

	@Column({ type: 'jsonb', nullable: true })
	metadata?: Record<string, unknown>;

	/**
	 * Generate a secure API key before insert
	 */
	@BeforeInsert()
	generateKey() {
		if (!this.key) {
			// Generate a secure random API key
			// Format: <prefix>_<random-string>
			const prefix = this.getKeyPrefix();
			const randomBytes = crypto.randomBytes(32).toString('hex');
			this.key = `${prefix}_${randomBytes}`;
		}
	}

	/**
	 * Get key prefix based on service type
	 */
	private getKeyPrefix(): string {
		const prefixMap: Record<ServiceType, string> = {
			[ServiceType.SCHEDULER]: 'sched',
			[ServiceType.AI_AGENT]: 'agent',
			[ServiceType.WEBHOOK]: 'hook',
			[ServiceType.INTEGRATION]: 'intg',
			[ServiceType.INTERNAL_SERVICE]: 'svc',
		};

		return prefixMap[this.serviceType] || 'api';
	}

	/**
	 * Check if API key is valid (active and not expired)
	 */
	isValid(): boolean {
		if (!this.isActive) {
			return false;
		}

		if (this.expiresAt && this.expiresAt < new Date()) {
			return false;
		}

		return true;
	}

	/**
	 * Update last used timestamp and IP
	 */
	updateLastUsed(ip?: string): void {
		this.lastUsedAt = new Date();
		if (ip) {
			this.lastUsedIp = ip;
		}
	}
}
