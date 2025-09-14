import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CourseEntity } from './course.entity';
import { SupportedLanguageEntity } from './supported-language.entity';

@Entity({
  name: 'course_supported_language',
  comment:
    'Any language that is understandable for the teacher who make the course',
})
export class CourseSupportedLanguageEntity extends ApplicationEntity {
  @Column({
    name: 'is_default',
    type: 'boolean',
    default: false,
    nullable: false,
  })
  isDefault: boolean;

  @Column({ name: 'language_id', nullable: false, type: 'uuid' })
  languageId: string;

  @Column({ name: 'course_id', type: 'uuid', nullable: false })
  courseId: string;

  @ManyToOne(() => CourseEntity, (course) => course.supportedLanguages)
  @JoinColumn({
    name: 'course_id',
    foreignKeyConstraintName: 'fk_course',
    referencedColumnName: 'id',
  })
  course: CourseEntity;

  @ManyToOne(
    () => SupportedLanguageEntity,
    (supportedLanguage) => supportedLanguage.courses,
  )
  @JoinColumn({
    name: 'language_id',
    foreignKeyConstraintName: 'fk_supported_language',
    referencedColumnName: 'id',
  })
  language: SupportedLanguageEntity;
}
