import { IApiConsumersConfig } from '@interfaces/app-environment';
import { registerAs } from '@nestjs/config';
import { validateApiConsumersConfig } from '@validators/config-validation';

export const apiConsumersConfig = registerAs('apiConsumersConfig', () => {
	const config: IApiConsumersConfig = {
		frontendBaseUrl: process.env.FRONTEND_BASE_URL,
		adminDashboardUrl: process.env.ADMIN_DASHBOARD_URL,
	};
	return validateApiConsumersConfig(config);
});
