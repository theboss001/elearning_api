import { Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserEntity } from './user.entity';
import { CourseEntity } from './course.entity';
import { CountryEntity } from './country.entity';

@Entity({
  name: 'country_course',
  comment: 'Any course proposed based on user location',
})
export class CountryCourseEntity extends ApplicationEntity {
  @ManyToOne(() => UserEntity, (user) => user.countryCourses)
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'fk_user_country_course',
    referencedColumnName: 'id',
  })
  user: UserEntity;

  @ManyToOne(() => CourseEntity, (course) => course.countries)
  @JoinColumn({
    name: 'course_id',
    foreignKeyConstraintName: 'fk_course',
    referencedColumnName: 'id',
  })
  course?: CourseEntity;

  @ManyToOne(() => CountryEntity, (country) => country.courses)
  @JoinColumn({
    name: 'country_id',
    foreignKeyConstraintName: 'fk_country',
    referencedColumnName: 'id',
  })
  country?: CountryEntity;
}
