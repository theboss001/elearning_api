import { Column, Entity, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { InstructorProfileEntity } from './instructor-profile.entity';
import { TransactionEntity } from './transaction.entity';
import { PayoutEntity } from './payout.entity';
import { AccountStatusEnum } from '../enums/entities-enums';
import { IAccount } from '../interfaces/IEntities';

@Entity({
	name: 'account',
	comment: 'Tracks financial balances for instructors',
})
export class AccountEntity extends ApplicationEntity implements IAccount {
	@Column({ name: 'instructor_profile_id', type: 'uuid', unique: true })
	instructorProfileId: string;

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

	@OneToOne(() => InstructorProfileEntity, instructorProfile => instructorProfile.account)
	@JoinColumn({
		name: 'instructor_profile_id',
		referencedColumnName: 'id',
		foreignKeyConstraintName: 'fk_account_instructor_profile',
	})
	instructorProfile: InstructorProfileEntity;

	@OneToMany(() => TransactionEntity, transaction => transaction.account)
	transactions: TransactionEntity[];

	@OneToMany(() => PayoutEntity, payout => payout.account)
	payouts: PayoutEntity[];
}
