import { TaxeEntity } from '@entities/taxe.entity';
import { GetTaxesByCountryQuery } from '@modules/taxes/queries';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { TaxesRepository } from '@repositories/taxes-repository';

@QueryHandler(GetTaxesByCountryQuery)
export class GetTaxesByCountryHandler
  implements IQueryHandler<GetTaxesByCountryQuery>
{
  constructor(private readonly taxesRepository: TaxesRepository) {}

  async execute(query: GetTaxesByCountryQuery): Promise<TaxeEntity[]> {
    const { countryCode } = query;
    return await this.taxesRepository.getTaxesByCountryCode(countryCode);
  }
}
