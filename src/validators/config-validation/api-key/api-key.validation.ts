import { IApiKeyConfig } from '@interfaces/app-environment';
import { plainToInstance } from 'class-transformer';
import { IsNotEmpty, IsString, validateSync } from 'class-validator';

class ApiKeyConfigVariables implements IApiKeyConfig {
	@IsString()
	@IsNotEmpty()
	internalApiKey: string;
}

export function validateApiKey(config: Record<string, unknown>): IApiKeyConfig {
	const validatedConfig = plainToInstance(ApiKeyConfigVariables, config, {
		enableImplicitConversion: true,
	});

	const errors = validateSync(validatedConfig, {
		skipMissingProperties: false,
	});

	if (errors.length > 0) {
		throw new Error(
			`API Key Configuration validation error: ${errors
				.map(error => Object.values(error.constraints || {}).join(', '))
				.join('; ')}`,
		);
	}

	return validatedConfig;
}
