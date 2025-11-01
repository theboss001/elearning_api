import { Repository, FindOptionsWhere } from 'typeorm';
import { FeatureEntity } from '../../entities/feature.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
	TypeormRepository,
	PaginationOptions,
	PaginatedResult,
} from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';

export interface FeatureFilters {
	scope?: ScopeEnum;
	state?: StateEnum;
	type?: FeatureTypeEnum;
	enabled?: boolean;
	search?: string;
}

@Injectable()
export class FeaturesRepository
	extends TypeormRepository<FeatureEntity>
	implements IBaseRepository<FeatureEntity>
{
	constructor(
		@InjectRepository(FeatureEntity)
		private readonly featuresRepository: Repository<FeatureEntity>,
	) {
		super(featuresRepository);
	}

	/**
	 * Get all features with optional filtering and pagination
	 */
	async getAllFeatures(
		filters?: FeatureFilters,
		pagination?: PaginationOptions,
	): Promise<FeatureEntity[] | PaginatedResult<FeatureEntity>> {
		const queryBuilder = this.featuresRepository.createQueryBuilder('feature');

		if (filters) {
			if (filters.scope) {
				queryBuilder.andWhere('feature.scope = :scope', {
					scope: filters.scope,
				});
			}

			if (filters.state) {
				queryBuilder.andWhere('feature.state = :state', {
					state: filters.state,
				});
			}

			if (filters.type) {
				queryBuilder.andWhere('feature.type = :type', {
					type: filters.type,
				});
			}

			if (filters.enabled !== undefined) {
				queryBuilder.andWhere('feature.enabled = :enabled', {
					enabled: filters.enabled,
				});
			}

			if (filters.search) {
				queryBuilder.andWhere(
					'(feature.key ILIKE :search OR feature.description ILIKE :search)',
					{
						search: `%${filters.search}%`,
					},
				);
			}
		}

		// Apply ordering
		queryBuilder.orderBy('feature.key', 'ASC');

		// Apply pagination
		if (pagination?.page && pagination?.limit) {
			const offset = (pagination.page - 1) * pagination.limit;
			queryBuilder.skip(offset).take(pagination.limit);

			const [data, total] = await queryBuilder.getManyAndCount();

			return {
				data,
				total,
				page: pagination.page,
				limit: pagination.limit,
				totalPages: Math.ceil(total / pagination.limit),
			};
		}

		const data = await queryBuilder.getMany();
		return data;
	}

	/**
	 * Get feature by key
	 */
	async getFeatureByKey(key: string): Promise<FeatureEntity | null> {
		return await this.featuresRepository.findOne({
			where: { key } as FindOptionsWhere<FeatureEntity>,
		});
	}

	/**
	 * Get features by scope
	 */
	async getFeaturesByScope(scope: ScopeEnum): Promise<FeatureEntity[]> {
		return await this.findBy({ scope } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get features by state
	 */
	async getFeaturesByState(state: StateEnum): Promise<FeatureEntity[]> {
		return await this.findBy({ state } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get features by type
	 */
	async getFeaturesByType(type: FeatureTypeEnum): Promise<FeatureEntity[]> {
		return await this.findBy({ type } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get features by enabled status
	 */
	async getFeaturesByEnabled(enabled: boolean): Promise<FeatureEntity[]> {
		return await this.findBy({ enabled } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get features by scope and enabled status
	 */
	async getFeaturesByScopeAndEnabled(
		scope: ScopeEnum,
		enabled: boolean,
	): Promise<FeatureEntity[]> {
		return await this.findBy({ scope, enabled } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get features by scope and state
	 */
	async getFeaturesByScopeAndState(
		scope: ScopeEnum,
		state: StateEnum,
	): Promise<FeatureEntity[]> {
		return await this.findBy({ scope, state } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get features by scope and type
	 */
	async getFeaturesByScopeAndType(
		scope: ScopeEnum,
		type: FeatureTypeEnum,
	): Promise<FeatureEntity[]> {
		return await this.findBy({ scope, type } as FindOptionsWhere<FeatureEntity>, {
			order: { key: 'ASC' },
		});
	}

	/**
	 * Get enabled features by scope
	 */
	async getEnabledFeaturesByScope(scope: ScopeEnum): Promise<FeatureEntity[]> {
		return await this.findBy(
			{
				scope,
				enabled: true,
			} as FindOptionsWhere<FeatureEntity>,
			{
				order: { key: 'ASC' },
			},
		);
	}

	/**
	 * Get stable features only
	 */
	async getStableFeatures(): Promise<FeatureEntity[]> {
		return await this.findBy(
			{
				state: StateEnum.STABLE,
			} as FindOptionsWhere<FeatureEntity>,
			{
				order: { key: 'ASC' },
			},
		);
	}

	/**
	 * Get beta features only
	 */
	async getBetaFeatures(): Promise<FeatureEntity[]> {
		return await this.findBy(
			{
				state: StateEnum.BETA,
			} as FindOptionsWhere<FeatureEntity>,
			{
				order: { key: 'ASC' },
			},
		);
	}

	/**
	 * Check if feature exists and is enabled
	 */
	async isFeatureEnabled(key: string): Promise<boolean> {
		const feature = await this.featuresRepository.findOne({
			where: {
				key,
				enabled: true,
			} as FindOptionsWhere<FeatureEntity>,
		});
		return !!feature;
	}

	/**
	 * Search features by key or description
	 */
	async searchFeatures(searchTerm: string, limit: number = 10): Promise<FeatureEntity[]> {
		return await this.featuresRepository
			.createQueryBuilder('feature')
			.where('(feature.key ILIKE :search OR feature.description ILIKE :search)', {
				search: `%${searchTerm}%`,
			})
			.orderBy('feature.key', 'ASC')
			.limit(limit)
			.getMany();
	}

	/**
	 * Get feature statistics
	 */
	async getFeatureStatistics(): Promise<{
		total: number;
		byScope: Record<string, number>;
		byState: Record<string, number>;
		byType: Record<string, number>;
		enabledCount: number;
		disabledCount: number;
	}> {
		const total = await this.count();

		const scopeStats = await this.featuresRepository
			.createQueryBuilder('feature')
			.select('feature.scope', 'scope')
			.addSelect('COUNT(*)', 'count')
			.groupBy('feature.scope')
			.getRawMany();

		const stateStats = await this.featuresRepository
			.createQueryBuilder('feature')
			.select('feature.state', 'state')
			.addSelect('COUNT(*)', 'count')
			.groupBy('feature.state')
			.getRawMany();

		const typeStats = await this.featuresRepository
			.createQueryBuilder('feature')
			.select('feature.type', 'type')
			.addSelect('COUNT(*)', 'count')
			.groupBy('feature.type')
			.getRawMany();

		const enabledCount = await this.count({
			enabled: true,
		} as FindOptionsWhere<FeatureEntity>);
		const disabledCount = total - enabledCount;

		return {
			total,
			byScope: scopeStats.reduce(
				(acc, row) => {
					acc[row.scope] = parseInt(row.count);
					return acc;
				},
				{} as Record<string, number>,
			),
			byState: stateStats.reduce(
				(acc, row) => {
					acc[row.state] = parseInt(row.count);
					return acc;
				},
				{} as Record<string, number>,
			),
			byType: typeStats.reduce(
				(acc, row) => {
					acc[row.type] = parseInt(row.count);
					return acc;
				},
				{} as Record<string, number>,
			),
			enabledCount,
			disabledCount,
		};
	}

	/**
	 * Upsert feature (create if not exists, update if exists)
	 */
	async upsertFeature(
		key: string,
		featureData: Partial<FeatureEntity>,
	): Promise<FeatureEntity> {
		const existingFeature = await this.getFeatureByKey(key);

		if (existingFeature) {
			const updated = await this.updateById(existingFeature.id, featureData);
			return updated!;
		} else {
			return await this.create({
				key,
				...featureData,
			} as Partial<FeatureEntity>);
		}
	}

	/**
	 * Enable feature by key
	 */
	async enableFeature(key: string): Promise<boolean> {
		const result = await this.featuresRepository.update(
			{ key } as FindOptionsWhere<FeatureEntity>,
			{ enabled: true },
		);
		return result.affected! > 0;
	}

	/**
	 * Disable feature by key
	 */
	async disableFeature(key: string): Promise<boolean> {
		const result = await this.featuresRepository.update(
			{ key } as FindOptionsWhere<FeatureEntity>,
			{ enabled: false },
		);
		return result.affected! > 0;
	}

	/**
	 * Update feature state by key
	 */
	async updateFeatureState(key: string, state: StateEnum): Promise<boolean> {
		const result = await this.featuresRepository.update(
			{ key } as FindOptionsWhere<FeatureEntity>,
			{ state },
		);
		return result.affected! > 0;
	}

	/**
	 * Get all available scopes
	 */
	async getAvailableScopes(): Promise<ScopeEnum[]> {
		return Object.values(ScopeEnum);
	}

	/**
	 * Get all available states
	 */
	async getAvailableStates(): Promise<StateEnum[]> {
		return Object.values(StateEnum);
	}

	/**
	 * Get all available types
	 */
	async getAvailableTypes(): Promise<FeatureTypeEnum[]> {
		return Object.values(FeatureTypeEnum);
	}
}
