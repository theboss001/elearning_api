import {
  Repository,
  FindOptionsWhere,
  FindManyOptions,
  FindOneOptions,
  UpdateResult,
  DeleteResult,
  FindOptionsOrder,
  DeepPartial,
} from 'typeorm';
import { Injectable, Logger } from '@nestjs/common';
import { ApplicationEntity } from '@entities/application.entity';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export abstract class TypeormRepository<T extends ApplicationEntity> {
  protected readonly logger = new Logger(this.constructor.name);

  constructor(protected readonly repository: Repository<T>) {}

  /**
   * Get all entities with optional pagination and relations
   */
  async findAll(
    options?: FindManyOptions<T> & PaginationOptions,
  ): Promise<T[] | PaginatedResult<T>> {
    try {
      const { page, limit, orderBy, orderDirection, ...findOptions } =
        options || {};

      if (page && limit) {
        const order: FindOptionsOrder<T> | undefined = orderBy
          ? ({ [orderBy]: orderDirection || 'ASC' } as FindOptionsOrder<T>)
          : undefined;

        const [data, total] = await this.repository.findAndCount({
          ...findOptions,
          skip: (page - 1) * limit,
          take: limit,
          order,
        });

        return {
          data,
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        };
      }

      const order: FindOptionsOrder<T> | undefined = orderBy
        ? ({ [orderBy]: orderDirection || 'ASC' } as FindOptionsOrder<T>)
        : undefined;

      return await this.repository.find({
        ...findOptions,
        order,
      });
    } catch (error) {
      this.logger.error(
        `Error finding all entities: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Find entity by ID
   */
  async findById(id: string, options?: FindOneOptions<T>): Promise<T | null> {
    try {
      return await this.repository.findOne({
        where: { id } as FindOptionsWhere<T>,
        ...options,
      });
    } catch (error) {
      this.logger.error(
        `Error finding entity by ID ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Find one entity by criteria
   */
  async findOne(
    criteria: FindOptionsWhere<T>,
    options?: FindOneOptions<T>,
  ): Promise<T | null> {
    try {
      return await this.repository.findOne({
        where: criteria,
        ...options,
      });
    } catch (error) {
      this.logger.error(
        `Error finding entity by criteria: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Find entities by criteria
   */
  async findBy(
    criteria: FindOptionsWhere<T>,
    options?: FindManyOptions<T>,
  ): Promise<T[]> {
    try {
      return await this.repository.find({
        where: criteria,
        ...options,
      });
    } catch (error) {
      this.logger.error(
        `Error finding entities by criteria: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Create a new entity
   */
  async create(entityData: DeepPartial<T>): Promise<T> {
    try {
      const entity = this.repository.create(entityData);
      return await this.repository.save(entity);
    } catch (error) {
      this.logger.error(`Error creating entity: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Create multiple entities
   */
  async createMany(entitiesData: DeepPartial<T>[]): Promise<T[]> {
    try {
      const entities = this.repository.create(entitiesData);
      return await this.repository.save(entities);
    } catch (error) {
      this.logger.error(
        `Error creating multiple entities: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Update entity by ID
   */
  async updateById(id: string, updateData: DeepPartial<T>): Promise<T | null> {
    try {
      await this.repository.update(id, updateData as any);
      return await this.findById(id);
    } catch (error) {
      this.logger.error(
        `Error updating entity by ID ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Update entities by criteria
   */
  async updateBy(
    criteria: FindOptionsWhere<T>,
    updateData: DeepPartial<T>,
  ): Promise<UpdateResult> {
    try {
      return await this.repository.update(criteria, updateData as any);
    } catch (error) {
      this.logger.error(
        `Error updating entities by criteria: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Delete entity by ID
   */
  async deleteById(id: string): Promise<DeleteResult> {
    try {
      return await this.repository.delete(id);
    } catch (error) {
      this.logger.error(
        `Error deleting entity by ID ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Delete entities by criteria
   */
  async deleteBy(criteria: FindOptionsWhere<T>): Promise<DeleteResult> {
    try {
      return await this.repository.delete(criteria);
    } catch (error) {
      this.logger.error(
        `Error deleting entities by criteria: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Soft delete entity by ID
   */
  async softDeleteById(id: string): Promise<UpdateResult> {
    try {
      return await this.repository.softDelete(id);
    } catch (error) {
      this.logger.error(
        `Error soft deleting entity by ID ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Count entities by criteria
   */
  async count(criteria?: FindOptionsWhere<T>): Promise<number> {
    try {
      return await this.repository.count({ where: criteria });
    } catch (error) {
      this.logger.error(
        `Error counting entities: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Check if entity exists by criteria
   */
  async exists(criteria: FindOptionsWhere<T>): Promise<boolean> {
    try {
      const count = await this.repository.count({ where: criteria });
      return count > 0;
    } catch (error) {
      this.logger.error(
        `Error checking entity existence: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Get repository instance for advanced queries
   */
  getRepository(): Repository<T> {
    return this.repository;
  }
}
