import { ICountry, ILanguage } from '@interfaces/IEntities';
import { ApplicationEntity } from './application.entity';
import { Column, Entity, JoinTable, ManyToMany, Relation } from 'typeorm';
import { CountryEntity } from './country.entity';

@Entity({
  name: 'supported_language',
  comment: 'Any supported language the plateform use',
})
export class SupportedLanguageEntity
  extends ApplicationEntity
  implements ILanguage
{
  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ name: 'name_local', type: 'varchar', length: 100 })
  nameLocal: string;

  @Column({ name: 'iso_639_1', type: 'char', length: 3, nullable: false })
  iso6391: string;

  @Column({ name: 'iso_639_2', type: 'char', length: 3, nullable: false })
  iso6392: string;

  @Column({ name: 'iso_639_3', type: 'char', length: 3, nullable: false })
  iso6393: string;

  @ManyToMany(() => CountryEntity, (countries) => countries.languages)
  countries: Relation<ICountry[]>;
}
