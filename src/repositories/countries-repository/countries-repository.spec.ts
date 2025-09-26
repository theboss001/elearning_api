import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

class MockCountryEntity {
  id: string;
  name: string;
  code: string;
  continent?: string;
  region?: string;
  currencyCode?: string;
  isLandlocked?: boolean;
}

class MockCountriesRepository {
  constructor(private repository: Repository<MockCountryEntity>) {}

  async getAllCountries(filters?: any, pagination?: any) {
    const queryBuilder = this.repository.createQueryBuilder('country');

    if (filters?.continent) {
      queryBuilder.andWhere('country.continent = :continent', {
        continent: filters.continent,
      });
    }

    if (filters?.region) {
      queryBuilder.andWhere('country.region = :region', {
        region: filters.region,
      });
    }

    if (filters?.currencyCode) {
      queryBuilder.andWhere('country.currencyCode = :currencyCode', {
        currencyCode: filters.currencyCode,
      });
    }

    if (filters?.isLandlocked !== undefined) {
      queryBuilder.andWhere('country.isLandlocked = :isLandlocked', {
        isLandlocked: filters.isLandlocked,
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (pagination?.page && pagination?.limit) {
      const skip = (pagination.page - 1) * pagination.limit;
      queryBuilder.skip(skip).take(pagination.limit);
      const [data, total] = await queryBuilder.getManyAndCount();
      return {
        data,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      };
    }

    return await queryBuilder.getMany();
  }

  async getContinents() {
    const result = await this.repository
      .createQueryBuilder('country')
      .select('DISTINCT country.continent', 'continent')
      .where('country.continent IS NOT NULL')
      .orderBy('country.continent', 'ASC')
      .getRawMany();

    return result.map((row) => row.continent);
  }

  async getRegions() {
    const result = await this.repository
      .createQueryBuilder('country')
      .select('DISTINCT country.region', 'region')
      .where('country.region IS NOT NULL')
      .orderBy('country.region', 'ASC')
      .getRawMany();

    return result.map((row) => row.region);
  }

  async getCurrencyCodes() {
    const result = await this.repository
      .createQueryBuilder('country')
      .select('DISTINCT country.currencyCode', 'currencyCode')
      .where('country.currencyCode IS NOT NULL')
      .orderBy('country.currencyCode', 'ASC')
      .getRawMany();

    return result.map((row) => row.currencyCode);
  }

  async searchCountries(searchTerm: string, limit: number = 10) {
    return await this.repository
      .createQueryBuilder('country')
      .where(
        '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
        { search: `%${searchTerm}%` },
      )
      .orderBy('country.name', 'ASC')
      .limit(limit)
      .getMany();
  }

  async getCountryStatistics() {
    const total = await this.repository.count();

    const continentStats = await this.repository
      .createQueryBuilder('country')
      .select('country.continent', 'continent')
      .addSelect('COUNT(*)', 'count')
      .where('country.continent IS NOT NULL')
      .groupBy('country.continent')
      .orderBy('count', 'DESC')
      .getRawMany();

    const regionStats = await this.repository
      .createQueryBuilder('country')
      .select('country.region', 'region')
      .addSelect('COUNT(*)', 'count')
      .where('country.region IS NOT NULL')
      .groupBy('country.region')
      .orderBy('count', 'DESC')
      .getRawMany();

    const landlockedCount = await this.repository.count({
      where: { isLandlocked: true },
    });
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

describe('CountriesRepository', () => {
  let repository: MockCountriesRepository;
  let mockRepository: jest.Mocked<Repository<MockCountryEntity>>;

  beforeEach(async () => {
    const mockQueryBuilder = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
      getManyAndCount: jest.fn(),
      getRawMany: jest.fn(),
    };

    const mockRepo = {
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      softDelete: jest.fn(),
      count: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: 'MockCountriesRepository',
          useFactory: () => new MockCountriesRepository(mockRepo as any),
        },
        {
          provide: getRepositoryToken(MockCountryEntity),
          useValue: mockRepo,
        },
      ],
    }).compile();

    repository = module.get<MockCountriesRepository>('MockCountriesRepository');
    mockRepository = module.get(getRepositoryToken(MockCountryEntity));
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('getAllCountries', () => {
    it('should return all countries without filters', async () => {
      const mockCountries = [
        { id: '1', name: 'United States', code: 'US' },
        { id: '2', name: 'Canada', code: 'CA' },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockCountries),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getAllCountries();

      expect(result).toEqual(mockCountries);
      expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('country');
    });

    it('should filter countries by continent', async () => {
      const mockCountries = [
        { id: '1', name: 'France', code: 'FR' },
        { id: '2', name: 'Germany', code: 'DE' },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockCountries),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getAllCountries({ continent: 'Europe' });

      expect(result).toEqual(mockCountries);
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'country.continent = :continent',
        { continent: 'Europe' },
      );
    });

    it('should return paginated results', async () => {
      const mockCountries = [{ id: '1', name: 'United States', code: 'US' }];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockCountries, 1]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getAllCountries(
        {},
        { page: 1, limit: 10 },
      );

      expect(result).toEqual({
        data: mockCountries,
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should filter by multiple criteria', async () => {
      const mockCountries = [{ id: '1', name: 'Switzerland', code: 'CH' }];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockCountries),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getAllCountries({
        continent: 'Europe',
        isLandlocked: true,
        currencyCode: 'CHF',
      });

      expect(result).toEqual(mockCountries);
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(3);
    });
  });

  describe('getContinents', () => {
    it('should return unique continents', async () => {
      const mockResult = [
        { continent: 'North America' },
        { continent: 'Europe' },
      ];

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockResult),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getContinents();

      expect(result).toEqual(['North America', 'Europe']);
    });
  });

  describe('getRegions', () => {
    it('should return unique regions', async () => {
      const mockResult = [
        { region: 'Western Europe' },
        { region: 'Eastern Europe' },
      ];

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockResult),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getRegions();

      expect(result).toEqual(['Western Europe', 'Eastern Europe']);
    });
  });

  describe('getCurrencyCodes', () => {
    it('should return unique currency codes', async () => {
      const mockResult = [{ currencyCode: 'USD' }, { currencyCode: 'EUR' }];

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockResult),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.getCurrencyCodes();

      expect(result).toEqual(['USD', 'EUR']);
    });
  });

  describe('searchCountries', () => {
    it('should search countries by name', async () => {
      const mockCountries = [{ id: '1', name: 'United States', code: 'US' }];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockCountries),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await repository.searchCountries('United');

      expect(result).toEqual(mockCountries);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        '(country.name ILIKE :search OR country.nameLocal ILIKE :search OR country.code ILIKE :search)',
        { search: '%United%' },
      );
    });

    it('should limit search results', async () => {
      const mockCountries = [{ id: '1', name: 'Test', code: 'TS' }];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockCountries),
      };

      mockRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      await repository.searchCountries('Test', 5);

      expect(mockQueryBuilder.limit).toHaveBeenCalledWith(5);
    });
  });

  describe('getCountryStatistics', () => {
    it('should return country statistics', async () => {
      const mockContinentStats = [
        { continent: 'Europe', count: '10' },
        { continent: 'Asia', count: '15' },
      ];
      const mockRegionStats = [
        { region: 'Western Europe', count: '5' },
        { region: 'Eastern Europe', count: '5' },
      ];

      const continentQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockContinentStats),
      };

      const regionQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockRegionStats),
      };

      mockRepository.createQueryBuilder
        .mockReturnValueOnce(continentQueryBuilder as any)
        .mockReturnValueOnce(regionQueryBuilder as any);

      mockRepository.count.mockResolvedValueOnce(25).mockResolvedValueOnce(5);

      const result = await repository.getCountryStatistics();

      expect(result).toEqual({
        total: 25,
        byContinent: {
          Europe: 10,
          Asia: 15,
        },
        byRegion: {
          'Western Europe': 5,
          'Eastern Europe': 5,
        },
        landlockedCount: 5,
        nonLandlockedCount: 20,
      });
    });
  });
});
