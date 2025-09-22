import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { CountryEntity } from '@entities/country.entity';

export interface ICountrySupportedLanguage {
  id: string;

  countryId: string;

  languageId: string;

  language: SupportedLanguageEntity;

  country: CountryEntity;
}
