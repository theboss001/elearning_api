import { Command } from '@nestjs/cqrs';
import {
	LoginErrorResponse,
	LoginResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/auth';
import { IUser } from '@interfaces/index';

export interface UserLoginMetadata {
	ipAddress?: string;
	userAgent?: string;
	deviceId?: string;
}

export class UserLogInCommand extends Command<
	LoginResponse<IUser> | LoginErrorResponse | PasswordValidationErrorResponse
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
