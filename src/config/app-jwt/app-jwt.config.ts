import { IJwtConfig } from '@interfaces/app-environment';
import { registerAs } from '@nestjs/config';
import { validateJwt } from '@validators/config-validation';

export const AppJwtConfig = registerAs('jwt', () => {
	const config: IJwtConfig = {
		accessTokenSecret: process.env.JWT_ACCESS_SECRET,
		refreshTokenSecret: process.env.JWT_REFRESH_SECRET,
		emailVerificationTokenSecret: process.env.JWT_EMAIL_VERIFICATION_SECRET,
		passwordResetTokenSecret: process.env.JWT_RESET_PASSWORD_SECRET,
		accessTokenExpiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN,
		refreshTokenExpiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN,
		emailVerificationTokenExpiresIn: process.env.JWT_EMAIL_VERIFICATION_EXPIRES_IN,
		passwordResetTokenExpiresIn: process.env.JWT_RESET_PASSWORD_EXPIRES_IN,
	};
	return validateJwt(config as unknown as Record<string, unknown>);
});
