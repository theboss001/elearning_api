import { PayoutStatusEnum } from '@enums/entities-enums';

export interface IPayout {
	id: string;
	payoutReference: string;
	accountId: string;
	paymentMethodId: string;
	amount: number;
	status: PayoutStatusEnum;
	requestedAt: Date;
	processedAt?: Date;
	invoiceId?: string;
	notes?: string;
	createdAt: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}
