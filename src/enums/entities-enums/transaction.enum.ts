export enum TransactionTypeEnum {
	CREDIT = 'credit',
	DEBIT = 'debit',
}

export enum TransactionCategoryEnum {
	COURSE_SALE = 'course_sale',
	PAYOUT = 'payout',
	REFUND = 'refund',
	COMMISSION = 'commission',
	WITHDRAWAL = 'withdrawal',
	DEPOSIT = 'deposit',
}

export enum TransactionStatusEnum {
	PENDING = 'pending',
	COMPLETED = 'completed',
	FAILED = 'failed',
	CANCELLED = 'cancelled',
}
