import { Column, Entity, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { AccountEntity } from './account.entity';
import { PayoutEntity } from './payout.entity';
import { OrderEntity } from './order.entity';
import {
	TransactionTypeEnum,
	TransactionCategoryEnum,
	TransactionStatusEnum,
} from '../enums/entities-enums';
import { ITransaction } from '../interfaces/index';

@Entity({
	name: 'transaction',
	comment: 'Tracks all financial movements in the platform',
})
export class TransactionEntity extends ApplicationEntity implements ITransaction {
	// Identification
	@Index()
	@Column({
		name: 'transaction_id',
		type: 'varchar',
		length: 100,
		unique: true,
	})
	transactionId: string;

	@Index()
	@Column({ name: 'account_id', type: 'uuid', nullable: false })
	accountId: string;

	@Index()
	@Column({ name: 'payout_id', type: 'uuid', nullable: true })
	payoutId?: string;

	@Index()
	@Column({ name: 'order_id', type: 'uuid', nullable: true })
	orderId?: string;

	// Transaction Details
	@Index()
	@Column({ type: 'enum', enum: TransactionTypeEnum, nullable: false })
	type: TransactionTypeEnum;

	@Index()
	@Column({
		type: 'enum',
		enum: TransactionCategoryEnum,
		nullable: false,
	})
	category: TransactionCategoryEnum;

	@Column({ type: 'decimal', precision: 12, scale: 2, nullable: false })
	amount: number;

	@Column({ type: 'varchar', length: 10, default: 'USD' })
	currency: string;

	@Column({
		name: 'exchange_rate',
		type: 'decimal',
		precision: 10,
		scale: 6,
		nullable: true,
	})
	exchangeRate?: number;

	@Index()
	@Column({
		type: 'enum',
		enum: TransactionStatusEnum,
		default: TransactionStatusEnum.PENDING,
	})
	status: TransactionStatusEnum;

	@Index()
	@Column({
		name: 'transaction_date',
		type: 'timestamp',
		default: () => 'CURRENT_TIMESTAMP',
	})
	transactionDate: Date;

	@Column({ type: 'varchar', length: 500, nullable: true })
	description?: string;

	// Balance Tracking
	@Column({
		name: 'balance_before',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	balanceBefore?: number;

	@Column({
		name: 'balance_after',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	balanceAfter?: number;

	// Payment Gateway
	@Index()
	@Column({
		name: 'gateway_transaction_id',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	gatewayTransactionId?: string;

	@Index()
	@Column({
		name: 'gateway_name',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	gatewayName?: string;

	@Column({
		name: 'gateway_fee',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	gatewayFee?: number;

	// Audit & Processing
	@Column({ name: 'processed_by', type: 'uuid', nullable: true })
	processedBy?: string;

	@Column({ name: 'approved_by', type: 'uuid', nullable: true })
	approvedBy?: string;

	@Column({ name: 'rejected_by', type: 'uuid', nullable: true })
	rejectedBy?: string;

	@Column({ name: 'rejection_reason', type: 'text', nullable: true })
	rejectionReason?: string;

	// Reconciliation
	@Column({ name: 'reconciled_at', type: 'timestamp', nullable: true })
	reconciledAt?: Date;

	@Index()
	@Column({
		name: 'reconciliation_reference',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	reconciliationReference?: string;

	@Index()
	@Column({ name: 'is_reconciled', type: 'boolean', default: false })
	isReconciled: boolean;

	// Metadata
	@Column({ type: 'simple-json', nullable: true })
	metadata?: Record<string, unknown>;

	@Column({ type: 'simple-array', nullable: true })
	tags?: string[];

	@ManyToOne(() => AccountEntity, account => account.transactions)
	@JoinColumn({ name: 'account_id', referencedColumnName: 'id' })
	account: AccountEntity;

	@ManyToOne(() => PayoutEntity, payout => payout.transactions, {
		nullable: true,
	})
	@JoinColumn({ name: 'payout_id', referencedColumnName: 'id' })
	payout?: PayoutEntity;

	@ManyToOne(() => OrderEntity, order => order.transactions, {
		nullable: true,
	})
	@JoinColumn({ name: 'order_id', referencedColumnName: 'id' })
	order?: OrderEntity;
}
