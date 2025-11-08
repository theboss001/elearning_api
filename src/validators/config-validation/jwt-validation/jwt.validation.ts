import { IsString, validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { IJwtValidationSchema } from '@interfaces/app-environment';

class JwtConfig {
	@IsString()
	accessTokenSecret: string;

	@IsString()
	refreshTokenSecret: string;

	@IsString()
	emailVerificationTokenSecret: string;

	@IsString()
	passwordResetTokenSecret: string;

	@IsString()
	accessTokenExpiresIn: string;

	@IsString()
	refreshTokenExpiresIn: string;

	@IsString()
	emailVerificationTokenExpiresIn: string;

	@IsString()
	passwordResetTokenExpiresIn: string;
}

export function validateJwt(config: Record<string, unknown>): IJwtValidationSchema {
	const jwtConfig = plainToInstance(JwtConfig, config);
	const errors = validateSync(jwtConfig, {
		skipMissingProperties: false,
	});
	if (errors.length > 0) {
		throw new Error(errors.toString());
	}
	return jwtConfig as unknown as IJwtValidationSchema;
}
