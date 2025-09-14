import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CertificateEntity } from './certificate.entity';
import { UserEntity } from './user.entity';
import { CourseEntity } from './course.entity';

@Entity({ name: 'user_course', comment: 'selected course by user' })
export class UserCourseEntity extends ApplicationEntity {
  @Column({
    name: 'certificate_id',
    type: 'uuid',
    nullable: true,
  })
  certificateId?: string;

  @OneToOne(() => CertificateEntity, (certif) => certif.course, {
    nullable: true,
  })
  @JoinColumn({ name: 'certificate_id', referencedColumnName: 'id' })
  certificate?: CertificateEntity;

  @ManyToOne(() => UserEntity, (user) => user.courses)
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'fk_user',
    referencedColumnName: 'id',
  })
  user: UserEntity;

  @ManyToOne(() => CourseEntity, (course) => course.userCourses)
  @JoinColumn({
    name: 'course_id',
    foreignKeyConstraintName: 'fk_user_course',
    referencedColumnName: 'id',
  })
  userCourse: CourseEntity;
}
