import { Entity, JoinColumn, ManyToOne, Index } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CourseEntity } from './course.entity';
import { CountryEntity } from './country.entity';

@Entity({
	name: 'country_course',
	comment: 'Any course proposed based on user location',
})
@Index(['course', 'country'])
export class CountryCourseEntity extends ApplicationEntity {
	@ManyToOne(() => CourseEntity, course => course.countries)
	@JoinColumn({
		name: 'course_id',
		foreignKeyConstraintName: 'FK_course',
		referencedColumnName: 'id',
	})
	course?: CourseEntity;

	@ManyToOne(() => CountryEntity, country => country.courses)
	@JoinColumn({
		name: 'country_id',
		foreignKeyConstraintName: 'FK_country',
		referencedColumnName: 'id',
	})
	country?: CountryEntity;
}
