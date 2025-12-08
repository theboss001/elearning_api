import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, Index } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CourseOrderEntity } from './course-order.entity';
import { TransactionEntity } from './transaction.entity';
import { OrderStatusEnum, FulfillmentStatusEnum } from '../enums/entities-enums';
import { InvoiceEntity } from './invoice.entity';
import { PaymentEntity } from './payment.entity';
import { UserEntity } from './user.entity';

@Entity({ name: 'order', comment: 'Any order the user makes' })
export class OrderEntity extends ApplicationEntity {
	// Order Identification
	@Column({
		name: 'order_number',
		type: 'varchar',
		length: 50,
		unique: true,
	})
	@Index()
	orderNumber: string;

	@Column({ name: 'user_id', nullable: false, type: 'uuid' })
	@Index()
	userId: string;

	// Financial Details
	@Column({
		name: 'total_amount',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: false,
	})
	totalAmount: number;

	@Column({ type: 'decimal', precision: 12, scale: 2, nullable: false })
	subtotal: number;

	@Column({
		name: 'tax_amount',
		type: 'decimal',
		precision: 12,
		scale: 2,
		default: 0,
	})
	taxAmount: number;

	@Column({
		name: 'discount_amount',
		type: 'decimal',
		precision: 12,
		scale: 2,
		default: 0,
	})
	discountAmount: number;

	@Column({ type: 'varchar', length: 10, default: 'USD' })
	currency: string;

	// Status Tracking
	@Column({
		type: 'enum',
		enum: OrderStatusEnum,
		default: OrderStatusEnum.PENDING,
	})
	@Index()
	status: OrderStatusEnum;

	@Column({
		name: 'payment_status',
		type: 'varchar',
		length: 50,
		default: 'pending',
	})
	@Index()
	paymentStatus: string;

	@Column({
		name: 'fulfillment_status',
		type: 'enum',
		enum: FulfillmentStatusEnum,
		default: FulfillmentStatusEnum.UNFULFILLED,
	})
	fulfillmentStatus: FulfillmentStatusEnum;

	// Timestamps
	@Column({
		name: 'order_date',
		type: 'timestamp',
		default: () => 'CURRENT_TIMESTAMP',
	})
	orderDate: Date;

	@Column({ name: 'paid_at', type: 'timestamp', nullable: true })
	paidAt?: Date;

	@Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
	cancelledAt?: Date;

	@Column({ name: 'cancelled_reason', type: 'text', nullable: true })
	cancelledReason?: string;

	@Column({ name: 'refunded_at', type: 'timestamp', nullable: true })
	refundedAt?: Date;

	@Column({
		name: 'refunded_amount',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	refundedAmount?: number;

	@Column({ name: 'refund_reason', type: 'text', nullable: true })
	refundReason?: string;

	// Address & Contact (for physical materials or billing)
	@Column({
		name: 'billing_address',
		type: 'simple-json',
		nullable: true,
	})
	billingAddress?: Record<string, string>;

	@Column({
		name: 'shipping_address',
		type: 'simple-json',
		nullable: true,
	})
	shippingAddress?: Record<string, string>;

	// Notes & Metadata
	@Column({ type: 'text', nullable: true })
	notes?: string;

	@Column({ name: 'admin_notes', type: 'text', nullable: true })
	adminNotes?: string;

	// Fraud Detection
	@Column({
		name: 'ip_address',
		type: 'varchar',
		length: 45,
		nullable: true,
	})
	ipAddress?: string;

	@Column({ name: 'user_agent', type: 'text', nullable: true })
	userAgent?: string;

	@ManyToOne(() => UserEntity, user => user.orders)
	@JoinColumn({
		name: 'user_id',
		foreignKeyConstraintName: 'FK_user_order',
		referencedColumnName: 'id',
	})
	user: UserEntity;

	@OneToMany(() => CourseOrderEntity, courseOrder => courseOrder.course)
	items: CourseOrderEntity[];

	@OneToOne(() => PaymentEntity, payment => payment.order, {
		nullable: true,
		onDelete: 'RESTRICT',
		onUpdate: 'CASCADE',
		eager: true,
	})
	payment?: PaymentEntity;

	@OneToOne(() => InvoiceEntity, invoice => invoice.order, {
		nullable: true,
		onDelete: 'RESTRICT',
		onUpdate: 'CASCADE',
		eager: true,
	})
	invoice: InvoiceEntity;

	@OneToMany(() => TransactionEntity, transaction => transaction.order, {
		nullable: true,
	})
	transactions?: TransactionEntity[];
}
