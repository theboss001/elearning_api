import { Column, Entity, OneToMany } from 'typeorm';
import { ApplicationEntity } from '.';
import { CourseOrderEntity } from './course-order.entity';

@Entity({
  name: 'discount',
  comment: 'Any discount applied on any course of the system',
})
export class DiscountEntity extends ApplicationEntity {
  @Column({ type: 'character varying' })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'decimal', precision: 4, default: 0.0 })
  rate: number;

  @OneToMany(() => CourseOrderEntity, (order) => order.discount, {
    nullable: true,
    eager: true,
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION',
  })
  orders?: CourseOrderEntity[];
}
