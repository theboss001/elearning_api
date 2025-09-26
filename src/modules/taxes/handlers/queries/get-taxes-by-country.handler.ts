import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetTaxesByCountryQuery } from '@modules/taxes/queries/get-taxes-by-country.query';
import { TaxesRepository } from '@repositories/taxes-repository/taxes-repository';
import { TaxeEntity } from '../../../../entities/taxe.entity';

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
