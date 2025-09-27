import { Test, TestingModule } from '@nestjs/testing';
import { GetAllCountriesHandler } from './get-all-countries.handler';
import { GetAllCountriesQuery } from '../../queries/get-all-countries.query';
import { CountriesRepository } from '@repositories/countries-repository';
import { CountryEntity } from '@entities/country.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

describe('GetAllCountriesHandler', () => {
  let handler: GetAllCountriesHandler;
  let countriesRepository: jest.Mocked<CountriesRepository>;

  const mockCountry: CountryEntity = {
    id: 'test-id',
    name: 'Test Country',
    code: 'TC',
    continent: 'Test Continent',
    region: 'Test Region',
    currencyCode: 'TCD',
    isLandlocked: false,
    createAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    languages: [],
    users: [],
    paymentMethods: [],
    taxes: [],
  } as CountryEntity;

  const mockPaginatedResult: PaginatedResult<CountryEntity> = {
    data: [mockCountry],
    total: 1,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  beforeEach(async () => {
    const mockCountriesRepository = {
      getAllCountries: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetAllCountriesHandler,
        {
          provide: CountriesRepository,
          useValue: mockCountriesRepository,
        },
      ],
    }).compile();

    handler = module.get<GetAllCountriesHandler>(GetAllCountriesHandler);
    countriesRepository = module.get(CountriesRepository);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('execute', () => {
    it('should return countries with pagination when filters and pagination are provided', async () => {
      // Arrange
      const filters = { continent: 'Europe' };
      const pagination = { page: 1, limit: 10 };
      const query = new GetAllCountriesQuery(filters, pagination);

      countriesRepository.getAllCountries.mockResolvedValue(
        mockPaginatedResult,
      );

      // Act
      const result = await handler.execute(query);

      // Assert
      expect(result).toEqual(mockPaginatedResult);
      expect(countriesRepository.getAllCountries).toHaveBeenCalledWith(
        filters,
        pagination,
      );
    });

    it('should return countries without pagination when only filters are provided', async () => {
      // Arrange
      const filters = { continent: 'Europe' };
      const query = new GetAllCountriesQuery(filters);

      countriesRepository.getAllCountries.mockResolvedValue([mockCountry]);

      // Act
      const result = await handler.execute(query);

      // Assert
      expect(result).toEqual([mockCountry]);
      expect(countriesRepository.getAllCountries).toHaveBeenCalledWith(
        filters,
        undefined,
      );
    });

    it('should return all countries when no filters or pagination are provided', async () => {
      // Arrange
      const query = new GetAllCountriesQuery();

      countriesRepository.getAllCountries.mockResolvedValue([mockCountry]);

      // Act
      const result = await handler.execute(query);

      // Assert
      expect(result).toEqual([mockCountry]);
      expect(countriesRepository.getAllCountries).toHaveBeenCalledWith(
        undefined,
        undefined,
      );
    });

    it('should handle empty results', async () => {
      // Arrange
      const query = new GetAllCountriesQuery();

      countriesRepository.getAllCountries.mockResolvedValue([]);

      // Act
      const result = await handler.execute(query);

      // Assert
      expect(result).toEqual([]);
      expect(countriesRepository.getAllCountries).toHaveBeenCalledWith(
        undefined,
        undefined,
      );
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const query = new GetAllCountriesQuery();
      const error = new Error('Database connection failed');

      countriesRepository.getAllCountries.mockRejectedValue(error);

      // Act & Assert
      await expect(handler.execute(query)).rejects.toThrow(
        'Database connection failed',
      );
    });
  });
});
