import { Module } from '@nestjs/common';
import {
	SendEmailVerificationCommandHandler,
	SendInstructorWelcomeEmailCommandHandler,
} from './commands';
import { EnvironmentConfigModule, AppJwtModule } from '@common/config';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { CqrsModule } from '@nestjs/cqrs';
import { AppTranslationModule } from '@services/i18n';
import { ResendEmailService } from './resend-email.service';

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
