import { OrderStatusEnum, FulfillmentStatusEnum } from '@enums/entities-enums';

export interface IOrder {
	// Order Identification
	orderNumber: string;
	userId: string;

	// Financial Details
	totalAmount: number;
	subtotal: number;
	taxAmount: number;
	discountAmount: number;
	currency: string;

	// Status Tracking
	status: OrderStatusEnum;
	paymentStatus: string;
	fulfillmentStatus: FulfillmentStatusEnum;

	// Timestamps
	orderDate: Date;
	paidAt?: Date;
	shippedAt?: Date;
	deliveredAt?: Date;
	cancelledAt?: Date;
	refundedAt?: Date;

	// Cancellation & Refunds
	cancelledReason?: string;
	refundedAmount?: number;
	refundReason?: string;

	// Address & Contact
	billingAddress?: Record<string, string>;
	shippingAddress?: Record<string, string>;

	// Notes & Metadata
	notes?: string;
	adminNotes?: string;

	// Fraud Detection
	ipAddress?: string;
	userAgent?: string;
}
