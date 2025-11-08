import { Module } from '@nestjs/common';
import { AppJwtService } from './app-jwt.service';
import { JwtModule } from '@nestjs/jwt';
import { EnvironmentConfigModule } from '@config/environment-config';
import { AppProvidersTokens } from '@utils/app-constants';

@Module({
	imports: [
		JwtModule.register({
			global: true,
			secret: process.env.JWT_SECRET,
			signOptions: {
				expiresIn: '30days',
			},
		}),
		EnvironmentConfigModule,
	],
	providers: [
		{
			provide: AppProvidersTokens.APP_JWT_CONFIG_SERVICE,
			useClass: AppJwtService,
		},
	],
	exports: [AppProvidersTokens.APP_JWT_CONFIG_SERVICE],
})
export class AppJwtModule {}
