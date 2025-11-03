import { IUser, IInstructor } from '@interfaces/IEntities';

export interface LoginResponse<T = IUser | IInstructor> {
	accessToken: string;
	refreshToken: string | null;
	user: T;
}

export interface LoginErrorResponse {
	message: string;
	statusCode: number;
}

export interface PasswordValidationErrorResponse {
	message: string;
	statusCode: number;
}
