import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApplicationEntity, CourseEntity } from '.';
import { OrderEntity } from './order.entity';
import { TaxeEntity } from './taxe.entity';
import { DiscountEntity } from './discount.entity';

@Entity({ name: 'course_order', comment: 'Any course order made by any user' })
export class CourseOrderEntity extends ApplicationEntity {
  @Column({
    name: 'applied_taxe_rate',
    type: 'decimal',
    scale: 2,
    precision: 4,
  })
  appliedTaxeRate: number;

  @Column({
    name: 'applied_discount_rate',
    type: 'decimal',
    scale: 2,
    precision: 4,
  })
  appliedDiscountRate: number;

  @Column({
    name: 'applied_discount_amount',
    type: 'int',
  })
  appliedDiscountAmount: number;

  @Column({
    name: 'applied_taxe_amount',
    type: 'int',
  })
  appliedTaxeAmount: number;

  @Column({ type: 'float' })
  price: number;

  @Column({ name: 'taxe_id', type: 'uuid' })
  taxeId: string;

  @Column({ name: 'course_id', type: 'uuid' })
  courseId: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @Column({ name: 'order_date', type: 'timestamp' })
  orderDate: Date;

  @ManyToOne(() => CourseEntity, (course) => course.orders)
  @JoinColumn({
    name: 'course_id',
    foreignKeyConstraintName: 'FK_course_order',
    referencedColumnName: 'id',
  })
  course: CourseEntity;

  @ManyToOne(() => OrderEntity, (order) => order.items)
  @JoinColumn({
    name: 'order_id',
    foreignKeyConstraintName: 'FK_order_item',
    referencedColumnName: 'id',
  })
  order: OrderEntity;

  @ManyToOne(() => TaxeEntity, (taxe) => taxe.orders)
  @JoinColumn({
    name: 'taxe_id',
    foreignKeyConstraintName: 'FK_course_taxe',
    referencedColumnName: 'id',
  })
  taxe: TaxeEntity;

  @ManyToOne(() => DiscountEntity, (discount) => discount.orders)
  @JoinColumn({
    name: 'discount_id',
    foreignKeyConstraintName: 'FK_order_discount',
  })
  discount: DiscountEntity;
}
