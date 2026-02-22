import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppProvidersTokens } from '@utils/app-constants';
import { EnvironmentConfigModule } from '../environment-config';
import { AppJwtService } from './app-jwt.service';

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
