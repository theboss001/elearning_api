import { IUser, IInstructor } from '@interfaces/IEntities';

export interface LoginResponse<T = IUser | IInstructor> {
	accessToken: {
		token: string;
		expiresIn: number;
	};

	refreshToken: {
		token: string;
		expiresIn: number;
	};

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
