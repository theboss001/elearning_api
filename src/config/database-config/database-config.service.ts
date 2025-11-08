import { Inject, Injectable } from '@nestjs/common';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import {
	IDatabaseConfig,
	IDatabaseConfigService,
	IDatabaseValidationSchema,
	LogLevel,
} from '@interfaces/database-config';
import { ConfigService } from '@nestjs/config';
import { EnvironmentConfigService } from '@config/environment-config/environment-config.service';
import { AppProvidersTokens } from '@utils/app-constants';

export interface CompositeConfigServiceSchema extends IDatabaseValidationSchema {}

@Injectable()
export class DatabaseConfigService implements IDatabaseConfigService<IDatabaseConfig> {
	private readonly slaves: Array<{
		host: string;
		port: number;
		username: string;
		password: string;
		database: string;
	}> = [];

	private readonly subscribers: Array<{
		name: string;
		path: string;
	}> = [];

	constructor(
		private readonly configService: ConfigService<CompositeConfigServiceSchema>,
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly environmentService: EnvironmentConfigService,
	) {}

	getHost(): string {
		return this.environmentService.getHost();
	}

	getPort(): number {
		return this.environmentService.getPort();
	}

	getUsername(): string {
		return this.environmentService.getUsername();
	}

	getPassword(): string {
		return this.environmentService.getPassword();
	}

	getDatabase(): string {
		return this.environmentService.getDatabase();
	}

	getUrl(): string {
		return (
			this.configService.get<string>('DATABASE_URL', {
				infer: true,
			}) || ''
		);
	}

	getSynchronize?(): boolean {
		return process.env.NODE_ENV !== 'production' ? true : false;
	}

	getLogging?(): boolean | 'all' | LogLevel[] {
		return this.environmentService.getNodeEnv() !== 'production'
			? 'all'
			: ['error', 'log', 'warn', 'info', 'migration', 'schema', 'query'];
	}

	getSsl?():
		| boolean
		| {
				rejectUnauthorized?: boolean;
				ca?: string;
				cert?: string;
				key?: string;
		  } {
		const isProduction = this.environmentService.getNodeEnv() === 'production';

		// Check if SSL is explicitly enabled via environment variable
		const sslEnabled = this.configService.get<string | boolean>('DATABASE_SSL', {
			infer: true,
		});

		if (sslEnabled === 'false' || sslEnabled === false) {
			return false;
		}

		// Enable SSL by default in production or if explicitly enabled
		if (isProduction || sslEnabled === 'true' || sslEnabled === true) {
			const sslConfig: {
				rejectUnauthorized?: boolean;
				ca?: string;
				cert?: string;
				key?: string;
			} = {};

			// Check for explicit rejectUnauthorized setting
			const rejectUnauthorized = this.configService.get<string | boolean>(
				'DATABASE_SSL_REJECT_UNAUTHORIZED',
				{
					infer: true,
				},
			);
			if (rejectUnauthorized !== undefined) {
				sslConfig.rejectUnauthorized =
					rejectUnauthorized === 'true' || rejectUnauthorized === true;
			} else {
				// Default to false for production (common for managed PostgreSQL services like Render)
				sslConfig.rejectUnauthorized = false;
			}

			// Add CA certificate if provided
			const ca = this.configService.get<string>('DATABASE_SSL_CA', {
				infer: true,
			});
			if (ca) {
				sslConfig.ca = ca;
			}

			// Add client certificate if provided
			const cert = this.configService.get<string>('DATABASE_SSL_CERT', {
				infer: true,
			});
			if (cert) {
				sslConfig.cert = cert;
			}

			// Add client key if provided
			const key = this.configService.get<string>('DATABASE_SSL_KEY', {
				infer: true,
			});
			if (key) {
				sslConfig.key = key;
			}

			return sslConfig;
		}

		return false;
	}

	getCharset?(): string {
		throw new Error('Method not implemented.');
	}

	getTimezone?(): string {
		throw new Error('Method not implemented.');
	}

	getCollation?(): string {
		throw new Error('Method not implemented.');
	}

	getReplication?(): {
		master: {
			host: string;
			port: number;
			username: string;
			password: string;
			database: string;
		};
		slaves: {
			host: string;
			port: number;
			username: string;
			password: string;
			database: string;
		}[];
	} {
		throw new Error('Method not implemented.');
	}

	getMigrationsRun?(): boolean {
		throw new Error('Method not implemented.');
	}

	getMigrationsTableName?(): string {
		throw new Error('Method not implemented.');
	}

	getSubscribers?(): string[] {
		throw new Error('Method not implemented.');
	}

	getNamingStrategy?() {
		throw new Error('Method not implemented.');
	}

	getMetadataTableName?(): string {
		throw new Error('Method not implemented.');
	}

	getExtra?() {
		throw new Error('Method not implemented.');
	}

	getEntities?(): string[] {
		throw new Error('Method not implemented.');
	}

	getMigrations?(): string[] {
		throw new Error('Method not implemented.');
	}

	getMinConnections?(): number {
		return this.configService.get<number>(`database.minConnections`, {
			infer: true,
		});
	}

	getAcquireTimeout?(): number {
		return this.configService.get<number>(`database.acquireTimeout`, {
			infer: true,
		});
	}

	getIdleTimeout?(): number {
		return this.configService.get<number>(`database.idleTimeout`, {
			infer: true,
		});
	}

	getConnectTimeout?(): number {
		return this.configService.get<number>(`database.connectTimeout`, {
			infer: true,
		});
	}

	getQueryTimeout?(): number {
		return this.configService.get<number>(`database.queryTimeout`, {
			infer: true,
		});
	}

	getCache?(): {
		duration: number;
		type: 'database' | 'redis' | 'memory';
		options?: any;
	} {
		return this.configService.get<{
			duration: number;
			type: 'database' | 'redis' | 'memory';
			options?: any;
		}>(`database.cache`, {
			infer: true,
		});
	}

	getQueryCache?(): {
		duration: number;
		type: 'database' | 'redis' | 'memory';
	} {
		return this.configService.get<{
			duration: number;
			type: 'database' | 'redis' | 'memory';
		}>(`database.queryCache`, {
			infer: true,
		});
	}

	get typeOrmConfig(): TypeOrmModuleOptions {
		const sslConfig = this.getSsl();

		const baseConfig: TypeOrmModuleOptions = {
			type: 'postgres',
			host: this.getHost(),
			port: this.getPort(),
			database: this.getDatabase(),
			username: this.getUsername(),
			password: this.getPassword(),
			synchronize: this.getSynchronize(),
			autoLoadEntities: true,
			migrations: [__dirname + '/../../database/migrations/**'],
			migrationsRun: true,
			migrationsTableName: 'migrations',
			migrationsTransactionMode: 'all',
			entities: [__dirname + '/../../entities/*.entity.{ts,js}'],
			subscribers: [__dirname + '/../../subscribers/*.subscriber.{ts,js}'],
			logging: this.getLogging(),
			cache: false,
			schema: 'public',
		};

		// Add SSL configuration if enabled (for PostgreSQL, SSL goes in extra.ssl)
		if (sslConfig) {
			return {
				...baseConfig,
				extra: {
					ssl: sslConfig,
				},
			};
		}

		return baseConfig;
	}
}
