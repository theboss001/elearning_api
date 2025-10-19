import { Entity, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { SchoolLevelEnum, UserActivationStatusEnum } from '@enums/entites-enums';
import { UserCertificateEntity } from './user-certificate.entity';
import { CertificateEntity } from './certificate.entity';
import { CountryEntity } from './country.entity';
import { UserCourseEntity } from './user-course.entity';
import { OrderEntity } from './order.entity';
import { UserQuizEntity } from './user-quiz.entity';

@Entity({ name: 'user', comment: 'Any user who use the plateform' })
export class UserEntity extends ApplicationEntity {
	@Column({ name: 'first_name', length: 255, type: 'varchar' })
	firstName: string;

	@Column({ name: 'last_name', length: 100, type: 'varchar' })
	lastName: string;

	@Column({ length: 255 })
	email: string;

	@Column({ name: 'user_name', length: 25 })
	userName: string;

	@Column({ type: 'varchar', length: 255 })
	password: string;

	@Column({ name: 'date_of_birth', type: 'date' })
	dateOfBirth: string;

	@Column({ name: 'country_id', type: 'uuid', nullable: false })
	countryId: string;

	@Column({ name: 'school_level_enum', type: 'enum', enum: SchoolLevelEnum })
	schoolLevel: SchoolLevelEnum;

	@Column({
		name: 'activation_status',
		type: 'enum',
		enum: UserActivationStatusEnum,
	})
	activationStatus: UserActivationStatusEnum;

	@OneToMany(() => UserCertificateEntity, uc => uc.user)
	certificates: CertificateEntity[];

	@ManyToOne(() => CountryEntity, country => country.users)
	@JoinColumn({
		name: 'country_id',
		foreignKeyConstraintName: 'fk_user_country',
		referencedColumnName: 'id',
	})
	country: CountryEntity;

	@OneToMany(() => UserCourseEntity, userCourse => userCourse.user, {
		nullable: true,
	})
	courses?: UserCourseEntity[];

	@OneToMany(() => OrderEntity, order => order.user, {
		nullable: true,
		eager: true,
		onDelete: 'CASCADE',
		onUpdate: 'CASCADE',
	})
	orders?: OrderEntity[];

	@OneToMany(() => UserQuizEntity, userQuiz => userQuiz.user, {
		nullable: true,
	})
	quizResponses?: UserQuizEntity[];
}
