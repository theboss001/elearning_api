import {
	TransactionTypeEnum,
	TransactionCategoryEnum,
	TransactionStatusEnum,
} from '@enums/entities-enums';

export interface ITransaction {
	id: string;
	accountId: string;
	instructorId?: string;
	payoutId?: string;
	orderId?: string;
	type: TransactionTypeEnum;
	category: TransactionCategoryEnum;
	amount: number;
	status: TransactionStatusEnum;
	description?: string;
	createdAt: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}
