import { Repository } from 'typeorm';
import { TaxeEntity } from '../../entities/taxe.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  TypeormRepository,
  PaginationOptions,
  PaginatedResult,
} from '@repositories/typeorm-repository';

// Export PaginationOptions for use in other modules
export { PaginationOptions } from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';

export interface TaxFilters {
  countryId?: string;
  countryCode?: string;
  rate?: number;
  isActive?: boolean;
}

@Injectable()
export class TaxesRepository
  extends TypeormRepository<TaxeEntity>
  implements IBaseRepository<TaxeEntity>
{
  constructor(
    @InjectRepository(TaxeEntity)
    private readonly taxesRepository: Repository<TaxeEntity>,
  ) {
    super(taxesRepository);
  }

  /**
   * Get all taxes with optional filtering and pagination
   */
  async getAllTaxes(
    filters?: TaxFilters,
    pagination?: PaginationOptions,
  ): Promise<TaxeEntity[] | PaginatedResult<TaxeEntity>> {
    const queryBuilder = this.taxesRepository
      .createQueryBuilder('tax')
      .leftJoinAndSelect('tax.country', 'country');

    if (filters) {
      if (filters.countryId) {
        queryBuilder.andWhere('tax.countryId = :countryId', {
          countryId: filters.countryId,
        });
      }

      if (filters.countryCode) {
        queryBuilder.andWhere('country.code = :countryCode', {
          countryCode: filters.countryCode,
        });
      }

      if (filters.rate !== undefined) {
        queryBuilder.andWhere('tax.rate = :rate', {
          rate: filters.rate,
        });
      }

      if (filters.isActive !== undefined) {
        const now = new Date();
        if (filters.isActive) {
          queryBuilder.andWhere(
            '(tax.validFrom IS NULL OR tax.validFrom <= :now) AND (tax.validTo IS NULL OR tax.validTo >= :now)',
            { now },
          );
        } else {
          queryBuilder.andWhere(
            '(tax.validFrom > :now OR tax.validTo < :now)',
            { now },
          );
        }
      }
    }

    queryBuilder.orderBy('tax.rate', 'ASC');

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
   * Get taxes by country code
   */
  async getTaxesByCountryCode(countryCode: string): Promise<TaxeEntity[]> {
    return await this.taxesRepository
      .createQueryBuilder('tax')
      .leftJoinAndSelect('tax.country', 'country')
      .where('country.code = :countryCode', { countryCode })
      .orderBy('tax.rate', 'ASC')
      .getMany();
  }

  /**
   * Get active taxes for a country
   */
  async getActiveTaxesByCountry(countryId: string): Promise<TaxeEntity[]> {
    const now = new Date();
    return await this.taxesRepository
      .createQueryBuilder('tax')
      .leftJoinAndSelect('tax.country', 'country')
      .where('tax.countryId = :countryId', { countryId })
      .andWhere(
        '(tax.validFrom IS NULL OR tax.validFrom <= :now) AND (tax.validTo IS NULL OR tax.validTo >= :now)',
        { now },
      )
      .orderBy('tax.rate', 'ASC')
      .getMany();
  }

  /**
   * Create a new tax for a country
   */
  async createTaxForCountry(
    countryId: string,
    rate: number,
    validFrom?: Date,
    validTo?: Date,
  ): Promise<TaxeEntity> {
    const tax = this.taxesRepository.create({
      countryId,
      rate,
      validFrom,
      validTo,
    });

    return await this.taxesRepository.save(tax);
  }
}
