import { registerAs } from '@nestjs/config';
import { validateEnvironment } from '@validators/config-validation';

export const environmentConfig = registerAs('environment', () => {
	const config = {
		nodeEnv: process.env.NODE_ENV,
		appEnv: process.env.APP_ENV,
		appPort: parseInt(process.env.APP_PORT),
		appHost: process.env.APP_HOST,
	};
	return validateEnvironment(config);
});
