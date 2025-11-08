import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppJwtModule } from '@config/app-jwt';

@Module({
	imports: [RepositoriesModule, AppJwtModule],
	providers: [
		JwtAuthGuard,
		{
			provide: APP_GUARD,
			useExisting: JwtAuthGuard,
		},
		RolesGuard,
		{
			provide: APP_GUARD,
			useExisting: RolesGuard,
		},
	],
	exports: [JwtAuthGuard, RolesGuard],
})
export class GuardsModule {}
