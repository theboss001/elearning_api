import { IApplicationEntity } from './application-entity.interface';

export interface ITaxe extends IApplicationEntity {
  rate: number;
  validFrom?: Date;
  validTo?: Date;
  countryId: string;
}
