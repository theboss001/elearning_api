import { ApplicationEntity } from './application.entity';
import { UserEntity } from './user.entity';
import { CertificateEntity } from './certificate.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity({
  name: 'user_certificate',
  comment:
    'Certificate given to the user after participating and finished course',
})
export class UserCertificateEntity extends ApplicationEntity {
  @Column({ name: 'user_id', nullable: true, type: 'uuid' })
  userId: string;

  @Column({ name: 'certificate_id', type: 'uuid', nullable: true })
  certificateId: string;

  @Column({ name: 'expire_in', nullable: true, type: 'timestamp' })
  expireIn?: Date;

  @Column({ name: 'delivered_at', nullable: true, type: 'timestamp' })
  deliveredAt?: Date;

  @ManyToOne(() => UserEntity, (user) => user.certificates, { nullable: true })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user: UserEntity;

  @ManyToOne(() => CertificateEntity, (certif) => certif.userCertificates, {
    nullable: true,
  })
  @JoinColumn({ name: 'certificate_id', referencedColumnName: 'id' })
  certificate: CertificateEntity;
}
