import { Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CourseEntity } from './course.entity';
import { SupportedLanguageEntity } from './supported-language.entity';

@Entity({
  name: 'course_subtitle_supported_language',
  comment: 'Any supported language for course subtitles',
})
export class CourseSubtitleSupportedLanguageEntity extends ApplicationEntity {
  @ManyToOne(() => CourseEntity, (course) => course.subtitles)
  @JoinColumn({
    name: 'course_id',
    foreignKeyConstraintName: 'fk_course_subtitle',
  })
  course: CourseEntity;

  @ManyToOne(
    () => SupportedLanguageEntity,
    (supportedLanguage) => supportedLanguage.subtitles,
  )
  @JoinColumn({
    name: 'language_id',
    foreignKeyConstraintName: 'fk_subtitle_language',
    referencedColumnName: 'id',
  })
  language: SupportedLanguageEntity;
}
