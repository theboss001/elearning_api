import { IQuery } from '@nestjs/cqrs';

export class GetCountryWithAllRelationsQuery implements IQuery {
  constructor(public readonly code: string) {}
}
