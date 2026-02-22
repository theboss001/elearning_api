import { Module } from "@nestjs/common";
import { EmailModule } from "@common/email";
import { AppJwtModule } from "@config/app-jwt";
import { EnvironmentConfigModule } from "@config/environment-config";
import { AdminProfileEntity } from "@entities/admin-profile.entity";
import { AdminRoleEntity } from "@entities/admin-role.entity";
import { InstructorProfileEntity } from "@entities/instructor-profile.entity";
import { PermissionEntity } from "@entities/permission.entity";
import { RoleEntity } from "@entities/role.entity";
import { UserEntity } from "@entities/user.entity";
import { ExceptionsModule } from "@exceptions/Exceptions.module";
import { CqrsModule } from "@nestjs/cqrs";
import { TypeOrmModule } from "@nestjs/typeorm";
import { InstructorsRepository } from "@repositories/instructors-repository";
import { RepositoriesModule } from "@repositories/repositories.module";
import { UserRepository } from "@repositories/user-repository";
import { AppTranslationModule } from "@services/i18n";
import { AuthController } from "./auth.controller";
import { UserLogInHandler, UpdateUserLastLoginHandler, InstructorLogInHandler, InstructorSignupHandler, CreateRefreshTokenHandler } from "./commands/handlers";
import { UserLogInEventHandler } from "./events";
import { UserLoginSaga } from "./sagas";


const handlers = [
	UserLogInHandler,
	UpdateUserLastLoginHandler,
	InstructorLogInHandler,
	InstructorSignupHandler,
	CreateRefreshTokenHandler,
];

const events = [UserLogInEventHandler];

const sagas = [UserLoginSaga];

@Module({
	imports: [
		CqrsModule,
		ExceptionsModule,
		AppTranslationModule,
		TypeOrmModule.forFeature([
			UserEntity,
			InstructorProfileEntity,
			RoleEntity,
			AdminRoleEntity,
			PermissionEntity,
			AdminProfileEntity,
		]),
		EmailModule,
		AppJwtModule,
		EnvironmentConfigModule,
		RepositoriesModule,
	],
	controllers: [AuthController],
	providers: [...handlers, ...sagas, ...events, UserRepository, InstructorsRepository],
	exports: [],
})
export class AuthModule {}
