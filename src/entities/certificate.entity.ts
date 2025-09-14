import { Entity, OneToMany, OneToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserCertificateEntity } from './user-certificate.entity';
import { UserCourseEntity } from './user-course.entity';

@Entity({ name: 'certificate', comment: 'Certificate attached to a course' })
export class CertificateEntity extends ApplicationEntity {
  @OneToMany(() => UserCertificateEntity, (certif) => certif.certificate)
  userCertificates: UserCertificateEntity[];

  @OneToOne(() => UserCourseEntity, (userCourse) => userCourse.certificate)
  course: UserCourseEntity;
}
