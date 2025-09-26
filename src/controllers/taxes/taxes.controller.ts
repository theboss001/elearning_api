import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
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
  ApiBody,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateTaxCommand } from '@modules/taxes/commands/create-tax.command';
import { UpdateTaxCommand } from '@modules/taxes/commands/update-tax.command';
import { DeleteTaxCommand } from '@modules/taxes/commands/delete-tax.command';
import { GetAllTaxesQuery } from '@modules/taxes/queries/get-all-taxes.query';
import { GetTaxesByCountryQuery } from '@modules/taxes/queries/get-taxes-by-country.query';
import { CreateTaxDto, UpdateTaxDto, TaxResponseDto } from '@modules/taxes/dto';

@ApiTags('taxes')
@Controller('taxes')
export class TaxesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  /**
   * Create a new tax for a country
   * POST /taxes
   */
  @Post()
  @ApiOperation({
    summary: 'Create a new tax',
    description: 'Creates a new tax for a specific country',
  })
  @ApiBody({
    type: CreateTaxDto,
    description: 'Tax data',
  })
  @ApiCreatedResponse({
    description: 'Tax created successfully',
    type: TaxResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid tax data',
  })
  async createTax(@Body() createTaxDto: CreateTaxDto) {
    const { countryId, rate, validFrom, validTo } = createTaxDto;
    return await this.commandBus.execute(
      new CreateTaxCommand(countryId, rate, validFrom, validTo),
    );
  }

  /**
   * Get all taxes with optional filtering and pagination
   * GET /taxes?page=1&limit=10&countryCode=FR&rate=20
   */
  @Get()
  @ApiOperation({
    summary: 'Get all taxes',
    description: 'Retrieves all taxes with optional filtering and pagination',
  })
  @ApiOkResponse({
    description: 'Taxes retrieved successfully',
    type: [TaxResponseDto],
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
    name: 'countryCode',
    required: false,
    description: 'Filter by country code',
    example: 'FR',
  })
  @ApiQuery({
    name: 'rate',
    required: false,
    description: 'Filter by tax rate',
    example: 20,
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filter by active status',
    example: true,
  })
  async getAllTaxes(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('countryCode') countryCode?: string,
    @Query('rate') rate?: string,
    @Query('isActive') isActive?: string,
  ) {
    const filters = {
      countryCode,
      rate: rate ? parseFloat(rate) : undefined,
      isActive:
        isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    };
    const pagination = { page, limit };

    return await this.queryBus.execute(
      new GetAllTaxesQuery(filters, pagination),
    );
  }

  /**
   * Get taxes by country code
   * GET /taxes/country/FR
   */
  @Get('country/:countryCode')
  @ApiOperation({
    summary: 'Get taxes by country code',
    description: 'Retrieves all taxes for a specific country',
  })
  @ApiParam({
    name: 'countryCode',
    description: 'ISO 3166-1 alpha-2 country code',
    example: 'FR',
  })
  @ApiOkResponse({
    description: 'Taxes retrieved successfully',
    type: [TaxResponseDto],
  })
  @ApiNotFoundResponse({
    description: 'Country not found',
  })
  async getTaxesByCountry(@Param('countryCode') countryCode: string) {
    return await this.queryBus.execute(new GetTaxesByCountryQuery(countryCode));
  }

  /**
   * Update a tax
   * PUT /taxes/:id
   */
  @Put(':id')
  @ApiOperation({
    summary: 'Update a tax',
    description: 'Updates an existing tax',
  })
  @ApiParam({
    name: 'id',
    description: 'Tax ID',
    example: 'uuid',
  })
  @ApiBody({
    type: UpdateTaxDto,
    description: 'Updated tax data',
  })
  @ApiOkResponse({
    description: 'Tax updated successfully',
    type: TaxResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Tax not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid tax data',
  })
  async updateTax(@Param('id') id: string, @Body() updateTaxDto: UpdateTaxDto) {
    const { rate, validFrom, validTo } = updateTaxDto;
    const result = await this.commandBus.execute(
      new UpdateTaxCommand(id, rate, validFrom, validTo),
    );

    if (!result) {
      throw new HttpException('Tax not found', HttpStatus.NOT_FOUND);
    }

    return result;
  }

  /**
   * Delete a tax
   * DELETE /taxes/:id
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a tax',
    description: 'Deletes a tax (soft delete)',
  })
  @ApiParam({
    name: 'id',
    description: 'Tax ID',
    example: 'uuid',
  })
  @ApiOkResponse({
    description: 'Tax deleted successfully',
  })
  @ApiNotFoundResponse({
    description: 'Tax not found',
  })
  async deleteTax(@Param('id') id: string) {
    await this.commandBus.execute(new DeleteTaxCommand(id));
    return { message: 'Tax deleted successfully' };
  }
}
