import { Command } from '@nestjs/cqrs';
import {
	LoginErrorResponse,
	LoginResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/auth';
import { IInstructor } from '@interfaces/IEntities';
import { UserLoginMetadata } from './user-login.command';

export class InstructorLogInCommand extends Command<
	LoginResponse<IInstructor> | LoginErrorResponse | PasswordValidationErrorResponse
> {
	constructor(
		public readonly email: string,
		public readonly password: string,
		public readonly lang?: string,
		public readonly metadata?: UserLoginMetadata,
	) {
		super();
	}
}
