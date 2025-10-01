import { Entity, OneToMany, OneToOne, Column } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserCertificateEntity } from './user-certificate.entity';
import { UserCourseEntity } from './user-course.entity';
import {
  CertificateLevelEnum,
  CertificateTypeEnum,
} from '@enums/entites-enums';

@Entity({ name: 'certificate', comment: 'Certificate attached to a course' })
export class CertificateEntity extends ApplicationEntity {
  @Column({ nullable: false, type: 'text' })
  signature: string;

  @Column({
    name: 'certificate_type_enum',
    type: 'enum',
    enum: CertificateTypeEnum,
  })
  type: CertificateTypeEnum;

  @Column({
    name: 'certificate_level_enum',
    type: 'enum',
    enum: CertificateLevelEnum,
  })
  level: CertificateLevelEnum;

  @OneToMany(() => UserCertificateEntity, certif => certif.certificate)
  userCertificates: UserCertificateEntity[];

  @OneToOne(() => UserCourseEntity, userCourse => userCourse.certificate)
  course: UserCourseEntity;
}
