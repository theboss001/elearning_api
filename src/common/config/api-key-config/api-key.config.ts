import { registerAs } from '@nestjs/config';
import { validateApiKey } from '@validators/config-validation';

export const apiKeyConfig = registerAs('apiKey', () => {
	const config = {
		internalApiKey: process.env.INTERNAL_API_KEY,
	};

	return validateApiKey(config);
});
