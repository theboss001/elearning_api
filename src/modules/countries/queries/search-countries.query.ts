import { IQuery } from '@nestjs/cqrs';

export class SearchCountriesQuery implements IQuery {
  constructor(
    public readonly searchTerm: string,
    public readonly limit: number = 10,
  ) {}
}
