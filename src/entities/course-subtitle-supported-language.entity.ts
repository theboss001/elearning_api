import { Entity, JoinColumn, ManyToOne, Column, OneToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CourseEntity } from './course.entity';
import { SupportedLanguageEntity } from './supported-language.entity';

@Entity({
  name: 'course_subtitle_supported_language',
  comment: 'Any supported language for course subtitles',
})
export class CourseSubtitleSupportedLanguageEntity extends ApplicationEntity {
  @Column({
    name: 'is_default',
    type: 'boolean',
    nullable: false,
    default: 'false',
  })
  isDefault: boolean;

  @ManyToOne(() => CourseEntity, (course) => course.subtitles)
  @JoinColumn({
    name: 'course_id',
    foreignKeyConstraintName: 'fk_course_subtitle',
  })
  course: CourseEntity;

  @OneToOne(
    () => SupportedLanguageEntity,
    (supportedLanguage) => supportedLanguage.sourceLang,
  )
  @JoinColumn({
    name: 'source_language_id',
    foreignKeyConstraintName: 'fk_subtitle_source_language',
    referencedColumnName: 'id',
  })
  sourceLanguage: SupportedLanguageEntity;

  @ManyToOne(
    () => SupportedLanguageEntity,
    (supportedLanguage) => supportedLanguage.targetLang,
  )
  @JoinColumn({
    name: 'target_language_id',
    foreignKeyConstraintName: 'fk_subtitle_target_language',
    referencedColumnName: 'id',
  })
  targetLanguage: SupportedLanguageEntity;
}
