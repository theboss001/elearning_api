import { Entity, Column, JoinColumn, OneToOne, ManyToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { OrderEntity } from './order.entity';
import { PaymentStatusEnum } from '../enums/entities-enums';
import { PaymentMethodEntity } from './payment-method.entity';

@Entity({ name: 'payment', comment: 'Any payment performed on the platform' })
export class PaymentEntity extends ApplicationEntity {
	@Column({ type: 'enum', enum: PaymentStatusEnum, default: 'pending' })
	status: PaymentStatusEnum;

	@Column({ type: 'float' })
	amount: number;

	@Column({ name: 'order_id', type: 'uuid' })
	orderId: string;

	@Column({ name: 'payment_date', type: 'timestamp' })
	paymentDate: Date;

	@Column({ name: 'payment_method_id', type: 'uuid' })
	paymentMethodId: string;

	@OneToOne(() => OrderEntity, order => order.payment)
	@JoinColumn({
		name: 'order_id',
		foreignKeyConstraintName: 'FK_order_payment',
		referencedColumnName: 'id',
	})
	order: OrderEntity;

	@ManyToOne(() => PaymentMethodEntity, paymentMethod => paymentMethod.payments)
	@JoinColumn({
		name: 'payment_method_id',
		referencedColumnName: 'id',
		foreignKeyConstraintName: 'FK_payment_method_payment',
	})
	paymentMethod: PaymentMethodEntity;
}
