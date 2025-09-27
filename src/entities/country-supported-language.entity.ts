import { ICountrySupportedLanguage } from '@interfaces/IEntities';
import { ApplicationEntity } from './application.entity';
import { CountryEntity } from './country.entity';
import { SupportedLanguageEntity } from './supported-language.entity';
import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';

@Entity({
  name: 'country_supported_language',
  comment: 'Any language spoken in a country',
})
@Unique(['countryId', 'languageId'])
export class CountrySupportedLanguageEntity
  extends ApplicationEntity
  implements ICountrySupportedLanguage
{
  @Column({ name: 'country_id', type: 'uuid' })
  countryId: string;

  @Column({ name: 'language_id', type: 'uuid' })
  languageId: string;

  @ManyToOne(() => SupportedLanguageEntity, (lang) => lang.countries)
  @JoinColumn({
    name: 'language_id',
    referencedColumnName: 'id',
  })
  language: SupportedLanguageEntity;

  @JoinColumn({
    name: 'country_id',
    referencedColumnName: 'id',
  })
  @ManyToOne(() => CountryEntity, (country) => country.languages)
  country: CountryEntity;
}
