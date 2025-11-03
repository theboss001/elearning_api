import { Module } from '@nestjs/common';
import { ResendEmailService } from './resend-email.service';
import { EnvironmentConfigModule } from '@config/environment-config';
import { AppTranslationModule } from '@services/i18n';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppJwtModule } from '@config/app-jwt';
import { SendEmailVerificationHandler } from './queries';
import { CqrsModule } from '@nestjs/cqrs';

const commandsHandlers = [SendEmailVerificationHandler];
const queriesHanlders = [];

@Module({
	imports: [EnvironmentConfigModule, AppTranslationModule, ExceptionsModule, AppJwtModule, CqrsModule.forRoot()],
	providers: [ResendEmailService, ...commandsHandlers, ...queriesHanlders],
	exports: [ResendEmailService],
})
export class EmailModule {}
