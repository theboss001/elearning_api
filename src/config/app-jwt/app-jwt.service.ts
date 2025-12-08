import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { EnvironmentConfigService } from '@config/environment-config';
import { AppProvidersTokens } from '@utils/app-constants';
import { JwtService } from '@nestjs/jwt';
import * as jwt from 'jsonwebtoken';
import * as moment from 'moment';

import { StringValue } from 'ms';

@Injectable()
export class AppJwtService {
	constructor(
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly envConfigService: EnvironmentConfigService,
		private readonly jwtService: JwtService,
	) {}

	async generateAccessToken(payload: Record<string, any>): Promise<string> {
		const secret = this.envConfigService.getJwtAccessSecret();
		const expiresIn = this.envConfigService.getJwtAccessTokenExpiresIn() as StringValue;
		return await this.generateToken(payload, secret, expiresIn);
	}

	get accessTokenExpiresIn(): number {
		const expiration = this.envConfigService.getJwtAccessTokenExpiresIn();
		const { value, unit } = this.splitTokenDurationPerUnites(expiration);
		return moment.duration(value, unit).asMilliseconds();
	}

	async validateAccessToken(token: string): Promise<Record<string, any>> {
		const secret = this.envConfigService.getJwtAccessSecret();
		return await this.verifyToken(token, secret);
	}

	async generateRefreshToken(payload: Record<string, any>): Promise<string> {
		const secret = this.envConfigService.getJwtRefreshSecret();
		const expiresIn = this.envConfigService.getJwtRefreshTokenExpiresIn() as StringValue;
		return await this.generateToken(payload, secret, expiresIn);
	}

	get refreshTokenExpiresIn(): number {
		const expiration = this.envConfigService.getJwtRefreshTokenExpiresIn();
		const { value, unit } = this.splitTokenDurationPerUnites(expiration);
		return moment.duration(value, unit).asMilliseconds();
	}

	async validateRefreshToken(token: string): Promise<Record<string, any>> {
		const secret = this.envConfigService.getJwtRefreshSecret();
		return await this.verifyToken(token, secret);
	}

	async generateEmailVerificationToken(payload: Record<string, any>): Promise<string> {
		const secret = this.envConfigService.getJwtEmailVerificationSecret();
		const expiresIn =
			this.envConfigService.getJwtEmailVerificationTokenExpiresIn() as StringValue;
		return await this.generateToken(payload, secret, expiresIn);
	}

	async validateEmailVerificationToken(token: string): Promise<Record<string, any>> {
		const secret = this.envConfigService.getJwtEmailVerificationSecret();
		return await this.verifyToken(token, secret);
	}

	async generatePasswordResetToken(payload: Record<string, any>): Promise<string> {
		const secret = this.envConfigService.getJwtPasswordResetSecret();
		const expiresIn = this.envConfigService.getJwtPasswordResetTokenExpiresIn() as StringValue;
		return await this.generateToken(payload, secret, expiresIn);
	}

	async validatePasswordResetToken(token: string): Promise<Record<string, any>> {
		const secret = this.envConfigService.getJwtPasswordResetSecret();
		return await this.verifyToken(token, secret);
	}

	private async generateToken(
		payload: Record<string, any>,
		secret: string,
		expiresIn: StringValue,
	): Promise<string> {
		return await this.jwtService.signAsync(payload, { secret, expiresIn });
	}

	private async verifyToken<T extends object = any>(token: string, secret: string): Promise<T> {
		try {
			return await this.jwtService.verifyAsync<T>(token, { secret });
		} catch (error) {
			throw new UnauthorizedException('Invalid or expired token', {
				description: 'The token is invalid or has expired',
				cause: error,
			});
		}
	}

	async decodeToken<T>(token: string, options?: jwt.DecodeOptions): Promise<T> {
		return this.jwtService.decode(token, options);
	}

	splitTokenDurationPerUnites(duration: string): {
		value: number;
		unit: moment.unitOfTime.DurationConstructor;
	} {
		const match = duration.match(/^(\d+)\s*(\w+)$/);

		if (!match) {
			throw new Error(`Invalid duration format: ${duration}`);
		}

		const value = parseInt(match[1], 10);
		const unit = match[2] as moment.unitOfTime.DurationConstructor;

		return { value, unit };
	}
}
