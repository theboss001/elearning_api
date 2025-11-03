import { Query } from '@nestjs/cqrs';
import {
	LoginErrorResponse,
	LoginResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/auth';
import { IUser } from '@interfaces/index';

export class UserLogInCommand extends Query<
	LoginResponse<IUser> | LoginErrorResponse | PasswordValidationErrorResponse
> {
	constructor(
		public readonly email: string,
		public readonly password: string,
		public readonly lang?: string,
	) {
		super();
	}
}
