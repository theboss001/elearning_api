import { EmailRecipientOptions } from '@interfaces/email';

export abstract class BaseEmail {
	/** "From" address for the email provider */
	protected abstract from: string;
	/** Client instance for the email provider */
	protected abstract client: any;
	/** API key for the email provider */
	protected abstract apiKey: string;

	protected abstract templatesDir: string;
	/**
	 * Send an email using Resend
	 * @param options - Required options to send the email
	 * @param extraArgs - Extra data to send that bypass the body translation method
	 */
	abstract send(options: EmailRecipientOptions, extraArgs?: Record<string, unknown>): void;
	/**
	 * Template rendering method
	 * @param template - template name
	 * @param body - body data for the template
	 * @param lang - language code
	 */
	protected abstract renderTemplate(
		template: string,
		body: Record<string, any>,
		lang: string,
	): Promise<string>;

	/**
	 * Translation method
	 * @param key - The key to translate
	 * @param lang - The language to translate to
	 * @param args - Optional arguments for translation
	 */
	protected abstract translate(
		key: string,
		lang: string,
		args?: Record<string, any>,
	): Promise<string>;
}
