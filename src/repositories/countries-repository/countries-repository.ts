import { Repository, FindOptionsWhere } from 'typeorm';
import { CountryEntity } from '../../entities/country.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  TypeormRepository,
  PaginationOptions,
  PaginatedResult,
} from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';

export interface CountryFilters {
  continent?: string;
  region?: string;
  currencyCode?: string;
  isLandlocked?: boolean;
  search?: string;
}

@Injectable()
export class CountriesRepository
  extends TypeormRepository<CountryEntity>
  implements IBaseRepository<CountryEntity>
{
  constructor(
    @InjectRepository(CountryEntity)
    private readonly countriesRepository: Repository<CountryEntity>,
  ) {
    super(countriesRepository);
  }

  /**
   * Get all countries with optional filtering and pagination
   */
  async getAllCountries(
    filters?: CountryFilters,
    pagination?: PaginationOptions,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const queryBuilder = this.countriesRepository.createQueryBuilder('country');

    if (filters) {
      if (filters.continent) {
        queryBuilder.andWhere('country.continent = :continent', {
          continent: filters.continent,
        });
      }

      if (filters.region) {
        queryBuilder.andWhere('country.region = :region', {
          region: filters.region,
        });
      }

      if (filters.currencyCode) {
        queryBuilder.andWhere('country.currencyCode = :currencyCode', {
          currencyCode: filters.currencyCode,
        });
      }

      if (filters.isLandlocked !== undefined) {
        queryBuilder.andWhere('country.isLandlocked = :isLandlocked', {
          isLandlocked: filters.isLandlocked,
        });
      }

      if (filters.search) {
        queryBuilder.andWhere(
          '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
          { search: `%${filters.search}%` },
        );
      }
    }

    // Apply ordering
    queryBuilder.orderBy('country.name', 'ASC');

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
   * Get country by code (ISO 3166-1 alpha-2)
   */
  async getCountryByCode(code: string): Promise<CountryEntity | null> {
    return await this.countriesRepository.findOne({
      where: { code } as FindOptionsWhere<CountryEntity>,
    });
  }

  /**
   * Get countries by continent
   */
  async getCountriesByContinent(continent: string): Promise<CountryEntity[]> {
    return await this.findBy({ continent } as FindOptionsWhere<CountryEntity>, {
      relations: ['languages', 'languages.language'],
      order: { name: 'ASC' },
    });
  }

  /**
   * Get countries by region
   */
  async getCountriesByRegion(region: string): Promise<CountryEntity[]> {
    return await this.findBy({ region } as FindOptionsWhere<CountryEntity>, {
      relations: ['languages', 'languages.language'],
      order: { name: 'ASC' },
    });
  }

  /**
   * Get countries by currency code
   */
  async getCountriesByCurrency(currencyCode: string): Promise<CountryEntity[]> {
    return await this.findBy(
      { currencyCode } as FindOptionsWhere<CountryEntity>,
      {
        relations: ['languages', 'languages.language'],
        order: { name: 'ASC' },
      },
    );
  }

  /**
   * Get all unique continents
   */
  async getContinents(): Promise<string[]> {
    const result = await this.countriesRepository
      .createQueryBuilder('country')
      .select('DISTINCT country.continent', 'continent')
      .where('country.continent IS NOT NULL')
      .orderBy('country.continent', 'ASC')
      .getRawMany();

    return result.map((row) => row.continent);
  }

  /**
   * Get all unique regions
   */
  async getRegions(): Promise<string[]> {
    const result = await this.countriesRepository
      .createQueryBuilder('country')
      .select('DISTINCT country.region', 'region')
      .where('country.region IS NOT NULL')
      .orderBy('country.region', 'ASC')
      .getRawMany();

    return result.map((row) => row.region);
  }

  /**
   * Get all unique currency codes
   */
  async getCurrencyCodes(): Promise<string[]> {
    const result = await this.countriesRepository
      .createQueryBuilder('country')
      .select('DISTINCT country.currencyCode', 'currencyCode')
      .where('country.currencyCode IS NOT NULL')
      .orderBy('country.currencyCode', 'ASC')
      .getRawMany();

    return result.map((row) => row.currencyCode);
  }

  /**
   * Search countries by name or code
   */
  async searchCountries(
    searchTerm: string,
    limit: number = 10,
  ): Promise<CountryEntity[]> {
    return await this.countriesRepository
      .createQueryBuilder('country')
      .where(
        '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
        { search: `%${searchTerm}%` },
      )
      .orderBy('country.name', 'ASC')
      .limit(limit)
      .getMany();
  }

  /**
   * Get countries with supported languages
   */
  async getCountriesWithLanguages(
    filters?: CountryFilters,
    pagination?: PaginationOptions,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const queryBuilder = this.countriesRepository
      .createQueryBuilder('country')
      .leftJoinAndSelect('country.languages', 'countryLang')
      .leftJoinAndSelect('countryLang.language', 'language');

    if (filters) {
      if (filters.continent) {
        queryBuilder.andWhere('country.continent = :continent', {
          continent: filters.continent,
        });
      }

      if (filters.region) {
        queryBuilder.andWhere('country.region = :region', {
          region: filters.region,
        });
      }

      if (filters.currencyCode) {
        queryBuilder.andWhere('country.currencyCode = :currencyCode', {
          currencyCode: filters.currencyCode,
        });
      }

      if (filters.isLandlocked !== undefined) {
        queryBuilder.andWhere('country.isLandlocked = :isLandlocked', {
          isLandlocked: filters.isLandlocked,
        });
      }

      if (filters.search) {
        queryBuilder.andWhere(
          '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
          { search: `%${filters.search}%` },
        );
      }
    }

    queryBuilder.orderBy('country.name', 'ASC');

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
   * Get countries with taxes
   */
  async getCountriesWithTaxes(
    filters?: CountryFilters,
    pagination?: PaginationOptions,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const queryBuilder = this.countriesRepository
      .createQueryBuilder('country')
      .leftJoinAndSelect('country.taxes', 'tax');

    if (filters) {
      if (filters.continent) {
        queryBuilder.andWhere('country.continent = :continent', {
          continent: filters.continent,
        });
      }

      if (filters.region) {
        queryBuilder.andWhere('country.region = :region', {
          region: filters.region,
        });
      }

      if (filters.currencyCode) {
        queryBuilder.andWhere('country.currencyCode = :currencyCode', {
          currencyCode: filters.currencyCode,
        });
      }

      if (filters.isLandlocked !== undefined) {
        queryBuilder.andWhere('country.isLandlocked = :isLandlocked', {
          isLandlocked: filters.isLandlocked,
        });
      }

      if (filters.search) {
        queryBuilder.andWhere(
          '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
          { search: `%${filters.search}%` },
        );
      }
    }

    queryBuilder.orderBy('country.name', 'ASC');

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
   * Get countries with payment methods
   */
  async getCountriesWithPaymentMethods(
    filters?: CountryFilters,
    pagination?: PaginationOptions,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const queryBuilder = this.countriesRepository
      .createQueryBuilder('country')
      .leftJoinAndSelect('country.paymentMethods', 'countryPaymentMethod')
      .leftJoinAndSelect('countryPaymentMethod.paymentMethod', 'paymentMethod');

    if (filters) {
      if (filters.continent) {
        queryBuilder.andWhere('country.continent = :continent', {
          continent: filters.continent,
        });
      }

      if (filters.region) {
        queryBuilder.andWhere('country.region = :region', {
          region: filters.region,
        });
      }

      if (filters.currencyCode) {
        queryBuilder.andWhere('country.currencyCode = :currencyCode', {
          currencyCode: filters.currencyCode,
        });
      }

      if (filters.isLandlocked !== undefined) {
        queryBuilder.andWhere('country.isLandlocked = :isLandlocked', {
          isLandlocked: filters.isLandlocked,
        });
      }

      if (filters.search) {
        queryBuilder.andWhere(
          '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
          { search: `%${filters.search}%` },
        );
      }
    }

    queryBuilder.orderBy('country.name', 'ASC');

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
   * Get country by code with all relations
   */
  async getCountryWithAllRelations(
    code: string,
  ): Promise<CountryEntity | null> {
    return await this.countriesRepository.findOne({
      where: { code } as FindOptionsWhere<CountryEntity>,
      relations: [
        'languages',
        'languages.language',
        'taxes',
        'paymentMethods',
        'paymentMethods.paymentMethod',
        'users',
        'courses',
      ],
    });
  }

  /**
   * Get country statistics
   */
  async getCountryStatistics(): Promise<{
    total: number;
    byContinent: Record<string, number>;
    byRegion: Record<string, number>;
    landlockedCount: number;
    nonLandlockedCount: number;
  }> {
    const total = await this.count();

    const continentStats = await this.countriesRepository
      .createQueryBuilder('country')
      .select('country.continent', 'continent')
      .addSelect('COUNT(*)', 'count')
      .where('country.continent IS NOT NULL')
      .groupBy('country.continent')
      .getRawMany();

    const regionStats = await this.countriesRepository
      .createQueryBuilder('country')
      .select('country.region', 'region')
      .addSelect('COUNT(*)', 'count')
      .where('country.region IS NOT NULL')
      .groupBy('country.region')
      .getRawMany();

    const landlockedCount = await this.count({
      isLandlocked: true,
    } as FindOptionsWhere<CountryEntity>);
    const nonLandlockedCount = total - landlockedCount;

    return {
      total,
      byContinent: continentStats.reduce(
        (acc, row) => {
          acc[row.continent] = parseInt(row.count);
          return acc;
        },
        {} as Record<string, number>,
      ),
      byRegion: regionStats.reduce(
        (acc, row) => {
          acc[row.region] = parseInt(row.count);
          return acc;
        },
        {} as Record<string, number>,
      ),
      landlockedCount,
      nonLandlockedCount,
    };
  }
}
