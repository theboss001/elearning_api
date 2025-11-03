import { Module } from '@nestjs/common';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@entities/user.entity';
import { InstructorEntity } from '@entities/instructor.entity';
import { AuthController } from '@controllers/auth';
import { JwtModule } from '@nestjs/jwt';
import { UserLoginSaga } from './sagas/user-login.saga';
import { UserRepository } from '@repositories/user-repository';
import { CqrsModule } from '@nestjs/cqrs';
import { AppTranslationModule } from '@services/i18n';
import { UserLogInHandler, UpdateUserLastLoginHandler } from './commands/handlers';
import { UserLogInEventHandler } from './events';

//handlers imports
const handlers = [UserLogInHandler, UpdateUserLastLoginHandler];

const events = [UserLogInEventHandler];

const sagas = [UserLoginSaga];

@Module({
	imports: [
		CqrsModule,
		ExceptionsModule,
		AppTranslationModule,
		TypeOrmModule.forFeature([UserEntity, InstructorEntity]),
		JwtModule.register({
			global: true,
			secret: process.env.JWT_SECRET,
			signOptions: {
				expiresIn: '30days',
			},
		}),
	],
	controllers: [AuthController],
	providers: [...handlers, ...sagas, ...events, UserRepository],
	exports: [],
})
export class AuthModule {}
