import { Column, Entity, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { InstructorEntity } from './instructor.entity';
import { TransactionEntity } from './transaction.entity';
import { PayoutEntity } from './payout.entity';
import { AccountStatusEnum } from '@enums/entities-enums';
import { IAccount } from '@interfaces/IEntities';

@Entity({
	name: 'account',
	comment: 'Tracks financial balances for instructors',
})
export class AccountEntity extends ApplicationEntity implements IAccount {
	@Column({ name: 'instructor_id', type: 'uuid', unique: true })
	instructorId: string;

	@Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
	balance: number;

	@Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
	pendingBalance: number;

	@Column({ type: 'varchar', length: 10, default: 'USD' })
	currency: string;

	@Column({ name: 'payout_method_id', type: 'uuid', nullable: true })
	payoutMethodId?: string;

	@Column({
		type: 'enum',
		enum: AccountStatusEnum,
		default: AccountStatusEnum.PENDING_VERIFICATION,
	})
	status: AccountStatusEnum;

	@OneToOne(() => InstructorEntity, instructor => instructor.account)
	@JoinColumn({ name: 'instructor_id', referencedColumnName: 'id' })
	instructor: InstructorEntity;

	@OneToMany(() => TransactionEntity, transaction => transaction.account)
	transactions: TransactionEntity[];

	@OneToMany(() => PayoutEntity, payout => payout.account)
	payouts: PayoutEntity[];
}
