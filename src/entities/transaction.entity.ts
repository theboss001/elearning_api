import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { AccountEntity } from './account.entity';
import { PayoutEntity } from './payout.entity';
import { OrderEntity } from './order.entity';
import { TransactionTypeEnum, TransactionCategoryEnum, TransactionStatusEnum } from '@enums/entites-enums';
import { ITransaction } from '@interfaces/index';

@Entity({ name: 'transaction', comment: 'Tracks all financial movements in the platform' })
export class TransactionEntity extends ApplicationEntity implements ITransaction {
	@Column({ name: 'account_id', type: 'uuid', nullable: false })
	accountId: string;

	@Column({ name: 'payout_id', type: 'uuid', nullable: true })
	payoutId?: string;

	@Column({ name: 'order_id', type: 'uuid', nullable: true })
	orderId?: string;

	@Column({ type: 'enum', enum: TransactionTypeEnum, nullable: false })
	type: TransactionTypeEnum;

	@Column({ type: 'enum', enum: TransactionCategoryEnum, nullable: false })
	category: TransactionCategoryEnum;

	@Column({ type: 'decimal', precision: 12, scale: 2, nullable: false })
	amount: number;

	@Column({ type: 'enum', enum: TransactionStatusEnum, default: TransactionStatusEnum.PENDING })
	status: TransactionStatusEnum;

	@Column({ type: 'varchar', length: 255, nullable: true })
	description?: string;

	@ManyToOne(() => AccountEntity, account => account.transactions)
	@JoinColumn({ name: 'account_id', referencedColumnName: 'id' })
	account: AccountEntity;

	@ManyToOne(() => PayoutEntity, payout => payout.transactions, { nullable: true })
	@JoinColumn({ name: 'payout_id', referencedColumnName: 'id' })
	payout?: PayoutEntity;

	@ManyToOne(() => OrderEntity, order => order.transactions, { nullable: true })
	@JoinColumn({ name: 'order_id', referencedColumnName: 'id' })
	order?: OrderEntity;
}
