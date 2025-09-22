import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { ApplicationEntity, InvoiceEntity, PaymentEntity, UserEntity } from '.';
import { CourseOrderEntity } from './course-order.entity';

@Entity({ name: 'order', comment: 'Any order the use makes' })
export class OrderEntity extends ApplicationEntity {
  @Column({ name: 'user_id', nullable: true, type: 'uuid' })
  userId: string;

  @ManyToOne(() => UserEntity, (user) => user.orders)
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_user_order',
    referencedColumnName: 'id',
  })
  user: UserEntity;

  @OneToMany(() => CourseOrderEntity, (courseOrder) => courseOrder.course)
  items: CourseOrderEntity[];

  @OneToOne(() => PaymentEntity, (payment) => payment.order, {
    nullable: true,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
    eager: true,
  })
  payment?: PaymentEntity;

  @OneToOne(() => InvoiceEntity, (invoice) => invoice.order, {
    nullable: true,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
    eager: true,
  })
  invoice: InvoiceEntity;
}
