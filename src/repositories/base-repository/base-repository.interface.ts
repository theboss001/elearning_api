import {
  FindOptionsWhere,
  FindManyOptions,
  FindOneOptions,
  UpdateResult,
  DeleteResult,
  DeepPartial,
} from 'typeorm';
import { ApplicationEntity } from '@entities/application.entity';
import {
  PaginationOptions,
  PaginatedResult,
} from '../typeorm-repository/typeorm-repository';

export interface IBaseRepository<T extends ApplicationEntity> {
  /**
   * Get all entities with optional pagination and relations
   */
  findAll(
    options?: FindManyOptions<T> & PaginationOptions,
  ): Promise<T[] | PaginatedResult<T>>;

  /**
   * Find entity by ID
   */
  findById(id: string, options?: FindOneOptions<T>): Promise<T | null>;

  /**
   * Find one entity by criteria
   */
  findOne(
    criteria: FindOptionsWhere<T>,
    options?: FindOneOptions<T>,
  ): Promise<T | null>;

  /**
   * Find entities by criteria
   */
  findBy(
    criteria: FindOptionsWhere<T>,
    options?: FindManyOptions<T>,
  ): Promise<T[]>;

  /**
   * Create a new entity
   */
  create(entityData: DeepPartial<T>): Promise<T>;

  /**
   * Create multiple entities
   */
  createMany(entitiesData: DeepPartial<T>[]): Promise<T[]>;

  /**
   * Update entity by ID
   */
  updateById(id: string, updateData: DeepPartial<T>): Promise<T | null>;

  /**
   * Update entities by criteria
   */
  updateBy(
    criteria: FindOptionsWhere<T>,
    updateData: DeepPartial<T>,
  ): Promise<UpdateResult>;

  /**
   * Delete entity by ID
   */
  deleteById(id: string): Promise<DeleteResult>;

  /**
   * Delete entities by criteria
   */
  deleteBy(criteria: FindOptionsWhere<T>): Promise<DeleteResult>;

  /**
   * Soft delete entity by ID
   */
  softDeleteById(id: string): Promise<UpdateResult>;

  /**
   * Count entities by criteria
   */
  count(criteria?: FindOptionsWhere<T>): Promise<number>;

  /**
   * Check if entity exists by criteria
   */
  exists(criteria: FindOptionsWhere<T>): Promise<boolean>;
}
