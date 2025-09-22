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
  @OneToMany(() => UserCertificateEntity, (certif) => certif.certificate)
  userCertificates: UserCertificateEntity[];

  @OneToOne(() => UserCourseEntity, (userCourse) => userCourse.certificate)
  course: UserCourseEntity;

  @Column({ nullable: false, type: 'text' })
  signature: string;

  @Column({ type: 'enum', enum: CertificateTypeEnum, nullable: false })
  type: CertificateTypeEnum;

  @Column({ type: 'enum', enum: CertificateLevelEnum, nullable: false })
  level: CertificateLevelEnum;
}
