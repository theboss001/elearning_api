export class SearchCountriesQuery {
  constructor(
    public readonly searchTerm: string,
    public readonly limit: number = 10,
  ) {}
}
