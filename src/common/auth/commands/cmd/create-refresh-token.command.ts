import { Command } from '@nestjs/cqrs';

export interface CreateRefreshTokenResponse {
	refreshToken: {
		token: string;
		expiresIn: number;
	};
	accessToken: {
		token: string;
		expiresIn: number;
	};
}

export class CreateRefreshTokenCommand extends Command<CreateRefreshTokenResponse> {
	constructor(public readonly tokenToRefresh: string) {
		super();
	}
}
