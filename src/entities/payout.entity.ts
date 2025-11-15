import { Column, Entity, ManyToOne, OneToMany, JoinColumn, OneToOne, Index } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { AccountEntity } from './account.entity';
import { TransactionEntity } from './transaction.entity';
import { InvoiceEntity } from './invoice.entity';
import { PaymentMethodEntity } from './payment-method.entity';
import { PayoutStatusEnum } from '../enums/entities-enums';
import { IPayout } from '../interfaces/index';

@Entity({
	name: 'payout',
	comment: 'Tracks instructor withdrawals and revenue payouts',
})
export class PayoutEntity extends ApplicationEntity implements IPayout {
	// Identification
	@Index()
	@Column({
		name: 'payout_reference',
		type: 'varchar',
		length: 100,
		unique: true,
	})
	payoutReference: string;

	@Index()
	@Column({ name: 'account_id', type: 'uuid' })
	accountId: string;

	@Index()
	@Column({ name: 'payment_method_id', type: 'uuid' })
	paymentMethodId: string;

	// Amount & Currency
	@Column({ name: 'amount', type: 'decimal', precision: 12, scale: 2 })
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

	@Column({
		name: 'original_amount',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	originalAmount?: number;

	@Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
	fees: number;

	@Column({
		name: 'net_amount',
		type: 'decimal',
		precision: 12,
		scale: 2,
	})
	netAmount: number;

	// Status & Processing
	@Index()
	@Column({
		name: 'status',
		type: 'enum',
		enum: PayoutStatusEnum,
		default: PayoutStatusEnum.PENDING,
		comment: 'Current status of the payout',
	})
	status: PayoutStatusEnum;

	@Index()
	@Column({
		name: 'requested_at',
		type: 'timestamp',
		default: () => 'CURRENT_TIMESTAMP',
	})
	requestedAt: Date;

	@Column({ name: 'processed_at', type: 'timestamp', nullable: true })
	processedAt?: Date;

	// Recipient Details
	@Column({ name: 'recipient_name', type: 'varchar', length: 255 })
	recipientName: string;

	@Column({ name: 'recipient_email', type: 'varchar', length: 255 })
	recipientEmail: string;

	@Column({
		name: 'recipient_account_info',
		type: 'simple-json',
		nullable: true,
	})
	recipientAccountInfo?: Record<string, string>;

	// Processing & Approval
	@Column({ type: 'varchar', length: 100, nullable: true })
	processor?: string;

	@Column({ name: 'approved_by', type: 'uuid', nullable: true })
	approvedBy?: string;

	@Column({ name: 'approved_at', type: 'timestamp', nullable: true })
	approvedAt?: Date;

	@Column({ name: 'rejected_by', type: 'uuid', nullable: true })
	rejectedBy?: string;

	@Column({ name: 'rejected_at', type: 'timestamp', nullable: true })
	rejectedAt?: Date;

	@Column({ name: 'rejection_reason', type: 'text', nullable: true })
	rejectionReason?: string;

	// External Reference
	@Index()
	@Column({
		name: 'external_transaction_id',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	externalTransactionId?: string;

	@Index()
	@Column({
		name: 'batch_id',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	batchId?: string;

	// Verification
	@Column({
		name: 'verification_status',
		type: 'varchar',
		length: 50,
		default: 'pending',
	})
	verificationStatus: string;

	@Column({ name: 'verification_attempts', type: 'int', default: 0 })
	verificationAttempts: number;

	@Column({ name: 'verified_at', type: 'timestamp', nullable: true })
	verifiedAt?: Date;

	// Retry Logic
	@Column({ name: 'retry_count', type: 'int', default: 0 })
	retryCount: number;

	@Column({ name: 'last_retry_at', type: 'timestamp', nullable: true })
	lastRetryAt?: Date;

	@Column({ name: 'next_retry_at', type: 'timestamp', nullable: true })
	nextRetryAt?: Date;

	@Column({ name: 'max_retries', type: 'int', default: 3 })
	maxRetries: number;

	// Tax Compliance
	@Column({
		name: 'tax_withheld',
		type: 'decimal',
		precision: 12,
		scale: 2,
		nullable: true,
	})
	taxWithheld?: number;

	@Column({
		name: 'tax_reporting_id',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	taxReportingId?: string;

	// References
	@Column({ name: 'invoice_id', type: 'uuid', nullable: true })
	invoiceId?: string;

	@Column({ type: 'text', nullable: true })
	notes?: string;

	@ManyToOne(() => AccountEntity, account => account.payouts)
	@JoinColumn({ name: 'account_id', referencedColumnName: 'id' })
	account: AccountEntity;

	@ManyToOne(() => PaymentMethodEntity, paymentMethod => paymentMethod.payouts)
	@JoinColumn({ name: 'payment_method_id', referencedColumnName: 'id' })
	paymentMethod: PaymentMethodEntity;

	@OneToOne(() => InvoiceEntity, invoice => invoice.payout, {
		nullable: true,
	})
	@JoinColumn({ name: 'invoice_id', referencedColumnName: 'id' })
	invoice?: InvoiceEntity;

	@OneToMany(() => TransactionEntity, transaction => transaction.payout)
	transactions: TransactionEntity[];
}
