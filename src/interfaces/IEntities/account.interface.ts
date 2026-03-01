import { AccountStatusEnum } from '@enums/entities-enums';

export interface IAccount {
	id: string;
	instructorProfileId: string;
	balance: number;
	pendingBalance: number;
	currency: string;
	payoutMethodId?: string;
	status: AccountStatusEnum;
	createdAt: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}
