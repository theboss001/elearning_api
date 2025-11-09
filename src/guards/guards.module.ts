import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppJwtModule } from '@config/app-jwt';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { EnvironmentConfigModule } from '@config/environment-config';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { AdminGuard } from './admin.guard';
import { InstructorGuard } from './instructor.guard';
import { UserGuard } from './user.guard';
import { AdminRolesGuard } from './admin-roles.guard';
import { PermissionGuard } from './permission.guard';
import { ApiKeyGuard } from './api-key.guard';

@Global()
@Module({
	imports: [RepositoriesModule, AppJwtModule, ExceptionsModule, EnvironmentConfigModule],
	providers: [
		ApiKeyGuard,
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
		AdminRolesGuard,
		PermissionGuard,
	],
	exports: [
		JwtAuthGuard,
		RolesGuard,
		AdminGuard,
		InstructorGuard,
		UserGuard,
		AdminRolesGuard,
		PermissionGuard,
		ApiKeyGuard,
	],
})
export class GuardsModule {}
