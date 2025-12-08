import { Module } from '@nestjs/common';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@entities/user.entity';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { RoleEntity } from '@entities/role.entity';
import { AdminRoleEntity } from '@entities/admin-role.entity';
import { PermissionEntity } from '@entities/permission.entity';
import { AdminProfileEntity } from '@entities/admin-profile.entity';
import { AuthController } from '@controllers/auth';
import { UserLoginSaga } from './sagas/user-login.saga';
import { UserRepository } from '@repositories/user-repository';
import { CqrsModule } from '@nestjs/cqrs';
import { AppTranslationModule } from '@services/i18n';
import {
	UserLogInHandler,
	UpdateUserLastLoginHandler,
	CreateRefreshTokenHandler,
} from './commands/handlers';
import { InstructorLogInHandler } from './commands/handlers/instructor-login.handler';
import { InstructorSignupHandler } from './commands/handlers/instructor-signup.handler';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { UserLogInEventHandler } from './events';
import { EmailModule } from '@modules/email';
import { AppJwtModule } from '@config/app-jwt';
import { EnvironmentConfigModule } from '@config/environment-config';
import { RepositoriesModule } from '@repositories/repositories.module';

//handlers imports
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
