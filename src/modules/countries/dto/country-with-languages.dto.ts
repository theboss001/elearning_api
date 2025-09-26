import { ApiProperty } from '@nestjs/swagger';
import { CountryResponseDto } from './country-response.dto';

export class SupportedLanguageDto {
  @ApiProperty({
    description: 'Language ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Language name',
    example: 'French',
  })
  name: string;

  @ApiProperty({
    description: 'Local language name',
    example: 'Français',
  })
  nameLocal: string;

  @ApiProperty({
    description: 'ISO 639-1 language code',
    example: 'fr',
  })
  iso6391: string;

  @ApiProperty({
    description: 'ISO 639-2 language code',
    example: 'fre',
  })
  iso6392: string;

  @ApiProperty({
    description: 'ISO 639-3 language code',
    example: 'fra',
  })
  iso6393: string;
}

export class CountrySupportedLanguageDto {
  @ApiProperty({
    description: 'Country supported language ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Supported language details',
    type: SupportedLanguageDto,
  })
  language: SupportedLanguageDto;
}

export class CountryWithLanguagesDto extends CountryResponseDto {
  @ApiProperty({
    description: 'List of supported languages in this country',
    type: [CountrySupportedLanguageDto],
  })
  languages: CountrySupportedLanguageDto[];
}
