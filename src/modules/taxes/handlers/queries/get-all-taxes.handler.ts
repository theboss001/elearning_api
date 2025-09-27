import { TaxeEntity } from '@entities/taxe.entity';
import { GetAllTaxesQuery } from '../../queries/get-all-taxes.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { TaxesRepository } from '@repositories/taxes-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetAllTaxesQuery)
export class GetAllTaxesHandler implements IQueryHandler<GetAllTaxesQuery> {
  constructor(private readonly taxesRepository: TaxesRepository) {}

  async execute(
    query: GetAllTaxesQuery,
  ): Promise<TaxeEntity[] | PaginatedResult<TaxeEntity>> {
    const { filters, pagination } = query;
    return await this.taxesRepository.getAllTaxes(filters, pagination);
  }
}
