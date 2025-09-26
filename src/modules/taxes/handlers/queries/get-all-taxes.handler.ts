import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAllTaxesQuery } from '@modules/taxes/queries/get-all-taxes.query';
import { TaxesRepository } from '@repositories/taxes-repository/taxes-repository';
import { TaxeEntity } from '../../../../entities/taxe.entity';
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
