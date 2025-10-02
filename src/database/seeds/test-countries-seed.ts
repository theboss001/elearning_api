import { DataSource } from 'typeorm';
import { CountryEntity } from '@entities/country.entity';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { CountrySupportedLanguageEntity } from '@entities/country-supported-language.entity';

export async function seedTestCountries(dataSource: DataSource): Promise<void> {
  console.log('Seeding test countries...');

  const countryRepository = dataSource.getRepository(CountryEntity);
  const languageRepository = dataSource.getRepository(SupportedLanguageEntity);
  const countryLanguageRepository = dataSource.getRepository(
    CountrySupportedLanguageEntity,
  );

  // Create test countries
  const testCountries = [
    {
      name: 'France',
      nameLocal: 'France',
      code: 'FR',
      areaSqKm: 551695,
      continent: 'Europe',
      region: 'Western Europe',
      capitalName: 'Paris',
      capitalLatitude: 48.85341,
      capitalLongitude: 2.3488,
      currency: 'Euro',
      currencyLocal: 'Euro',
      currencyCode: 'EUR',
      currencySymbol: '€',
      currencyNumeric: 978,
      currencySubunitValue: 100,
      currencySubunitName: 'Cent',
      flag: '🇫🇷',
      isLandlocked: false,
      postalCodeFormat: '#####',
      postalCodeRegex: '^(\\d{5})$',
      iso31661Numeric: 250,
      iso31661Alpha2: 'FR',
      iso31661Alpha3: 'FRA',
      tld: 'fr',
      vehicleCode: 'F',
    },
    {
      name: 'Germany',
      nameLocal: 'Deutschland',
      code: 'DE',
      areaSqKm: 357114,
      continent: 'Europe',
      region: 'Western Europe',
      capitalName: 'Berlin',
      capitalLatitude: 52.52,
      capitalLongitude: 13.405,
      currency: 'Euro',
      currencyLocal: 'Euro',
      currencyCode: 'EUR',
      currencySymbol: '€',
      currencyNumeric: 978,
      currencySubunitValue: 100,
      currencySubunitName: 'Cent',
      flag: '🇩🇪',
      isLandlocked: false,
      postalCodeFormat: '#####',
      postalCodeRegex: '^(\\d{5})$',
      iso31661Numeric: 276,
      iso31661Alpha2: 'DE',
      iso31661Alpha3: 'DEU',
      tld: 'de',
      vehicleCode: 'D',
    },
    {
      name: 'United States',
      nameLocal: 'United States',
      code: 'US',
      areaSqKm: 9833517,
      continent: 'North America',
      region: 'Northern America',
      capitalName: 'Washington',
      capitalLatitude: 38.9072,
      capitalLongitude: -77.0369,
      currency: 'US Dollar',
      currencyLocal: 'United States dollar',
      currencyCode: 'USD',
      currencySymbol: '$',
      currencyNumeric: 840,
      currencySubunitValue: 100,
      currencySubunitName: 'Cent',
      flag: '🇺🇸',
      isLandlocked: false,
      postalCodeFormat: '#####-####',
      postalCodeRegex: '^(\\d{5})(-\\d{4})?$',
      iso31661Numeric: 840,
      iso31661Alpha2: 'US',
      iso31661Alpha3: 'USA',
      tld: 'us',
      vehicleCode: 'USA',
    },
  ];

  // Create test languages
  const testLanguages = [
    {
      name: 'French',
      nameLocal: 'français',
      iso6391: 'fr',
      iso6392: 'fra',
      iso6393: 'fra',
    },
    {
      name: 'German',
      nameLocal: 'Deutsch',
      iso6391: 'de',
      iso6392: 'deu',
      iso6393: 'deu',
    },
    {
      name: 'English',
      nameLocal: 'English',
      iso6391: 'en',
      iso6392: 'eng',
      iso6393: 'eng',
    },
    {
      name: 'Spanish',
      nameLocal: 'español',
      iso6391: 'es',
      iso6392: 'spa',
      iso6393: 'spa',
    },
  ];

  // Insert countries
  for (const countryData of testCountries) {
    const existingCountry = await countryRepository.findOne({
      where: { code: countryData.code },
    });

    if (!existingCountry) {
      const country = countryRepository.create(countryData);
      await countryRepository.save(country);
      console.log(
        `✅ Created test country: ${countryData.name} (${countryData.code})`,
      );
    } else {
      console.log(
        `ℹ️  Test country already exists: ${countryData.name} (${countryData.code})`,
      );
    }
  }

  // Insert languages
  for (const languageData of testLanguages) {
    const existingLanguage = await languageRepository.findOne({
      where: { iso6391: languageData.iso6391 },
    });

    if (!existingLanguage) {
      const language = languageRepository.create(languageData);
      await languageRepository.save(language);
      console.log(
        `Created test language: ${languageData.name} (${languageData.iso6391})`,
      );
    } else {
      console.log(
        `Test language already exists: ${languageData.name} (${languageData.iso6391})`,
      );
    }
  }

  // Create country-language associations
  const france = await countryRepository.findOne({ where: { code: 'FR' } });
  const germany = await countryRepository.findOne({ where: { code: 'DE' } });
  const usa = await countryRepository.findOne({ where: { code: 'US' } });

  const french = await languageRepository.findOne({ where: { iso6391: 'fr' } });
  const german = await languageRepository.findOne({ where: { iso6391: 'de' } });
  const english = await languageRepository.findOne({
    where: { iso6391: 'en' },
  });

  if (france && french) {
    const existingAssociation = await countryLanguageRepository.findOne({
      where: { countryId: france.id, languageId: french.id },
    });
    if (!existingAssociation) {
      const association = countryLanguageRepository.create({
        countryId: france.id,
        languageId: french.id,
      });
      await countryLanguageRepository.save(association);
      console.log('Created France-French association');
    }
  }

  if (germany && german) {
    const existingAssociation = await countryLanguageRepository.findOne({
      where: { countryId: germany.id, languageId: german.id },
    });
    if (!existingAssociation) {
      const association = countryLanguageRepository.create({
        countryId: germany.id,
        languageId: german.id,
      });
      await countryLanguageRepository.save(association);
      console.log('✅ Created Germany-German association');
    }
  }

  if (usa && english) {
    const existingAssociation = await countryLanguageRepository.findOne({
      where: { countryId: usa.id, languageId: english.id },
    });
    if (!existingAssociation) {
      const association = countryLanguageRepository.create({
        countryId: usa.id,
        languageId: english.id,
      });
      await countryLanguageRepository.save(association);
      console.log('✅ Created USA-English association');
    }
  }

  console.log('✅ Test countries seeding completed!');
}
