import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { GetAllCountriesQuery } from '@modules/countries/queries/get-all-countries.query';
import { GetCountryByCodeQuery } from '@modules/countries/queries/get-country-by-code.query';
import { SearchCountriesQuery } from '@modules/countries/queries/search-countries.query';
import { GetCountryStatisticsQuery } from '@modules/countries/queries/get-country-statistics.query';
import {
  CountryResponseDto,
  PaginatedResponseDto,
  CountryStatisticsDto,
} from '@modules/countries/dto';

@ApiTags('countries')
@Controller('countries')
export class CountriesController {
  constructor(private readonly queryBus: QueryBus) {}

  /**
   * Get all countries with optional filtering and pagination
   * GET /countries?page=1&limit=10&continent=Europe&search=France
   */
  @Get()
  @ApiOperation({
    summary: 'Get all countries',
    description:
      'Retrieves the list of all countries with optional filtering and pagination',
  })
  @ApiOkResponse({
    description: 'Countries list retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of items per page',
    example: 10,
  })
  @ApiQuery({
    name: 'continent',
    required: false,
    description: 'Filter by continent',
    example: 'Europe',
  })
  @ApiQuery({
    name: 'region',
    required: false,
    description: 'Filter by region',
    example: 'Western Europe',
  })
  @ApiQuery({
    name: 'currencyCode',
    required: false,
    description: 'Filter by currency code',
    example: 'EUR',
  })
  @ApiQuery({
    name: 'isLandlocked',
    required: false,
    description: 'Filter by landlocked countries',
    example: false,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Text search',
    example: 'France',
  })
  async getAllCountries(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('continent') continent?: string,
    @Query('region') region?: string,
    @Query('currencyCode') currencyCode?: string,
    @Query('isLandlocked') isLandlocked?: string,
    @Query('search') search?: string,
  ) {
    const filters = {
      continent,
      region,
      currencyCode,
      isLandlocked:
        isLandlocked === 'true'
          ? true
          : isLandlocked === 'false'
            ? false
            : undefined,
      search,
    };
    const pagination = { page, limit };

    return await this.queryBus.execute(
      new GetAllCountriesQuery(filters, pagination),
    );
  }

  /**
   * Search countries by name or code
   * GET /countries/search?q=France&limit=5
   */
  @Get('search')
  @ApiOperation({
    summary: 'Search countries',
    description:
      'Search countries by name, local name or code with result limitation',
  })
  @ApiQuery({
    name: 'q',
    description: 'Search term',
    example: 'France',
    required: true,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Maximum number of results',
    example: 10,
    required: false,
  })
  @ApiOkResponse({
    description: 'Search results retrieved successfully',
    type: [CountryResponseDto],
  })
  @ApiBadRequestResponse({
    description: 'Missing or invalid search term',
  })
  async searchCountries(
    @Query('q') searchTerm: string,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    if (!searchTerm) {
      return { error: 'Search term is required' };
    }
    return await this.queryBus.execute(
      new SearchCountriesQuery(searchTerm, limit),
    );
  }

  /**
   * Get country by code
   * GET /countries/US
   */
  @Get(':code')
  @ApiOperation({
    summary: 'Get country by code',
    description:
      'Retrieves details of a specific country using its ISO 3166-1 alpha-2 code',
  })
  @ApiParam({
    name: 'code',
    description: 'ISO 3166-1 alpha-2 country code (2 uppercase letters)',
    example: 'FR',
  })
  @ApiOkResponse({
    description: 'Country retrieved successfully',
    type: CountryResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Country not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid country code',
  })
  async getCountryByCode(@Param('code') code: string) {
    const result = await this.queryBus.execute(new GetCountryByCodeQuery(code));

    if (!result) {
      throw new HttpException('Country not found', HttpStatus.NOT_FOUND);
    }

    return result;
  }

  /**
   * Get country statistics
   * GET /countries/meta/statistics
   */
  @Get('meta/statistics')
  @ApiOperation({
    summary: 'Get country statistics',
    description:
      'Retrieves global statistics about countries (distribution by continent, region, etc.)',
  })
  @ApiOkResponse({
    description: 'Statistics retrieved successfully',
    type: CountryStatisticsDto,
  })
  async getCountryStatistics() {
    return await this.queryBus.execute(new GetCountryStatisticsQuery());
  }
}
