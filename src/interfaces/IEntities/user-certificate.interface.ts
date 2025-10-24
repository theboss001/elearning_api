export interface IUserCertificate {
	// User and Certificate Association
	userId: string;
	certificateId: string;

	// Certificate Details
	issuedAt: Date;
	expiresAt?: Date;
	isValid: boolean;

	// Certificate Content
	certificateNumber: string;
	verificationCode: string;

	// Delivery & Access
	deliveredAt?: Date;
	downloadUrl?: string;
	viewUrl?: string;

	// Metadata
	metadata?: Record<string, any>;
	additionalFields?: Record<string, string>;
}
