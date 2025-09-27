import { IQuery } from '@nestjs/cqrs';

export class GetCountryStatisticsQuery implements IQuery {
  constructor() {}
}
