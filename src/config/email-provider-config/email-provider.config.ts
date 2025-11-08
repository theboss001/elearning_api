import { IEmailProviderConfig } from '@interfaces/app-environment';
import { registerAs } from '@nestjs/config';
import { validateEmailProvider } from '@validators/config-validation';

export const emailProviderConfig = registerAs('email', () => {
	const config: IEmailProviderConfig = {
		resendEmailFrom: process.env.RESEND_EMAIL_FROM,
		resendApiKey: process.env.RESEND_API_KEY,
		templatesDir: process.env.EMAIL_TEMPLATES_DIR || 'templates',
	};

	return validateEmailProvider(config as unknown as Record<string, any>);
});
