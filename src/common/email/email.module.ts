import { Module } from '@nestjs/common';
import { ResendEmailService } from './resend-email.service';
import { EnvironmentConfigModule } from '@config/environment-config';
import { AppTranslationModule } from '@services/i18n';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppJwtModule } from '@config/app-jwt';
import { CqrsModule } from '@nestjs/cqrs';
import {
	SendEmailVerificationCommandHandler,
	SendInstructorWelcomeEmailCommandHandler,
} from './commands';

const commandsHandlers = [
	SendEmailVerificationCommandHandler,
	SendInstructorWelcomeEmailCommandHandler,
];
const queriesHandlers = [];

@Module({
	imports: [
		EnvironmentConfigModule,
		AppTranslationModule,
		ExceptionsModule,
		AppJwtModule,
		CqrsModule.forRoot(),
	],
	providers: [ResendEmailService, ...commandsHandlers, ...queriesHandlers],
	exports: [ResendEmailService],
})
export class EmailModule {}
