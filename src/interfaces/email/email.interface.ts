export interface EmailRecipientOptions<T = Record<string, unknown> | Record<string, unknown>[]> {
	to: string;
	subject: string;
	body?: T;
	template: string;
	cc?: string | string[];
	bcc?: string | string[];
	attachments?: Array<{
		filename: string;
		content: Buffer | string;
	}>;
	replyTo?: string;
	lang?: string;
}
