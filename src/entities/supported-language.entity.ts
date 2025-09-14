import { ISupportedLanguage } from '@interfaces/IEntities';
import { ApplicationEntity } from './application.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { CountryEntity } from './country.entity';
import { CountrySupportedLanguageEntity } from './country-supported-language.entity';
import { CourseSupportedLanguageEntity } from './course-supported-language.entity';
import { CourseSubtitleSupportedLanguageEntity } from './course-subtitle-supported-language.entity';

@Entity({
  name: 'supported_language',
  comment: 'Any supported language the plateform use',
})
export class SupportedLanguageEntity
  extends ApplicationEntity
  implements ISupportedLanguage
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

  @OneToMany(() => CountryEntity, (countries) => countries.languages, {
    cascade: true,
    eager: true,
    onDelete: 'NO ACTION',
  })
  countries: CountrySupportedLanguageEntity[];

  @OneToMany(
    () => CourseSupportedLanguageEntity,
    (supportedLanguage) => supportedLanguage.course,
    {
      nullable: true,
    },
  )
  courses?: CourseSupportedLanguageEntity[];

  @OneToMany(
    () => CourseSupportedLanguageEntity,
    (supportedLanguage) => supportedLanguage.language,
    { nullable: true },
  )
  subtitles?: CourseSubtitleSupportedLanguageEntity[];
}
