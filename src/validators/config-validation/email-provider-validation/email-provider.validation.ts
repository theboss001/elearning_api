import { IEmailProviderValidationSchema } from '@interfaces/app-environment';
import { IsEmail, IsNotEmpty, IsString, validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';

class EmailProviderConfig {
	@IsEmail()
	@IsNotEmpty()
	resendEmailFrom: string;

	@IsString()
	@IsNotEmpty()
	resendApiKey: string;

	@IsString()
	@IsNotEmpty()
	templatesDir: string;
}

export function validateEmailProvider(
	config: Record<string, unknown>,
): IEmailProviderValidationSchema {
	const validatedConfig = plainToInstance(EmailProviderConfig, config, {
		enableImplicitConversion: true,
	});
	const errors = validateSync(validatedConfig, {
		skipMissingProperties: false,
	});
	if (errors.length > 0) {
		throw new Error(errors.toString());
	}
	return validatedConfig as unknown as IEmailProviderValidationSchema;
}
