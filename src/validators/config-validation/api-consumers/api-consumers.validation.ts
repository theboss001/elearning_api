import { IsNotEmpty, IsString, validateSync } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { IApiConsumersConfig, IApiConsumersValidationSchema } from '@interfaces/app-environment';

class ApiConsumerConfig implements IApiConsumersConfig {
	@IsString()
	@IsNotEmpty()
	frontendBaseUrl: string;

	@IsString()
	@IsNotEmpty()
	adminDashboardUrl: string;
}

export function validateApiConsumersConfig(
	config: Record<string, any>,
): IApiConsumersValidationSchema {
	const validateConfig = plainToClass(ApiConsumerConfig, config, {
		enableImplicitConversion: true,
	});
	const errors = validateSync(validateConfig);
	if (errors.length > 0) {
		throw new Error(errors.toString());
	}

	return validateConfig as unknown as IApiConsumersValidationSchema;
}
export { ApiConsumerConfig };
