import { Column, Entity, ManyToOne, OneToMany, JoinColumn, OneToOne } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { AccountEntity } from './account.entity';
import { TransactionEntity } from './transaction.entity';
import { InvoiceEntity } from './invoice.entity';
import { PaymentMethodEntity } from './payment-method.entity';
import { PayoutStatusEnum } from '@enums/entites-enums';
import { IPayout } from '@interfaces/index';

@Entity({ name: 'payout', comment: 'Tracks instructor withdrawals and revenue payouts' })
export class PayoutEntity extends ApplicationEntity implements IPayout {
	@Column({ name: 'payout_reference', type: 'varchar', length: 100, unique: true })
	payoutReference: string;

	@Column({ name: 'account_id', type: 'uuid' })
	accountId: string;

	@Column({ name: 'payment_method_id', type: 'uuid' })
	paymentMethodId: string;

	@Column({ name: 'amount', type: 'decimal', precision: 12, scale: 2 })
	amount: number;

	@Column({
		name: 'status',
		type: 'enum',
		enum: PayoutStatusEnum,
		default: PayoutStatusEnum.PENDING,
		comment: 'Current status of the payout',
	})
	status: PayoutStatusEnum;

	@Column({ name: 'requested_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
	requestedAt: Date;

	@Column({ name: 'processed_at', type: 'timestamp', nullable: true })
	processedAt?: Date;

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

	@OneToOne(() => InvoiceEntity, invoice => invoice.payout, { nullable: true })
	@JoinColumn({ name: 'invoice_id', referencedColumnName: 'id' })
	invoice?: InvoiceEntity;

	@OneToMany(() => TransactionEntity, transaction => transaction.payout)
	transactions: TransactionEntity[];
}
