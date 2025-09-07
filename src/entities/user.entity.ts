import { Entity, Column } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { SchoolLevelEnum } from '@enums/entites-enums';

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

  @Column({ name: 'school_level_enum', type: 'enum', enum: SchoolLevelEnum })
  schoolLevel: SchoolLevelEnum;

  @Column({ name: 'country_id', type: 'uuid', nullable: false })
  countryId: string;
}
