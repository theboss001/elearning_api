import { CertificateLevelEnum, CertificateTypeEnum } from '@enums/entities-enums';

export interface ICertificate {
	// Basic Information
	signature: string;
	type: CertificateTypeEnum;
	level: CertificateLevelEnum;

	// Certificate Details
	title: string;
	description?: string;
	issuerName: string;
	issuerLogo?: string;

	// Validity & Expiration
	issuedDate: Date;
	expirationDate?: Date;
	isValid: boolean;

	// Course & User Association
	courseId?: string;
	userId?: string;

	// Certificate Content
	certificateNumber: string;
	verificationCode: string;
	templateId?: string;

	// Digital Features
	digitalSignature?: string;
	blockchainHash?: string;
	verificationUrl?: string;

	// Metadata
	metadata?: Record<string, any>;
	additionalFields?: Record<string, string>;
}
