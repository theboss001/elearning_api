import { CourseSubtitleSupportedLanguageEntity } from '@entities/course-subtitle-supported-language.entity';
import { CourseSupportedLanguageEntity } from '@entities/course-supported-language.entity';

export interface ICourse {
  id: string;

  duration: number;

  description: string;

  name: string;

  supportedLanguageId: string;

  subtitleLanguageId?: string;

  supportedLanguages: CourseSupportedLanguageEntity[];

  subtitles?: CourseSubtitleSupportedLanguageEntity[];
}
