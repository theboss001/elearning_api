import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { AdminGuard } from './admin.guard';
import { InstructorGuard } from './instructor.guard';
import { UserGuard } from './user.guard';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppJwtModule } from '@config/app-jwt';
import { ExceptionsModule } from '@exceptions/Exceptions.module';

@Module({
	imports: [RepositoriesModule, AppJwtModule, ExceptionsModule],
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
		AdminGuard,
		InstructorGuard,
		UserGuard,
	],
	exports: [JwtAuthGuard, RolesGuard, AdminGuard, InstructorGuard, UserGuard],
})
export class GuardsModule {}
