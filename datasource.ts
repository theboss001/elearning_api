import 'dotenv/config';
import { DataSource } from 'typeorm';
import { join } from 'path';

const env = process.env.NODE_ENV ?? 'development';

const toBool = (value?: string | boolean | null) => {
	if (typeof value === 'boolean') {
		return value;
	}
	if (typeof value === 'string') {
		return ['true', '1', 'yes'].includes(value.toLowerCase());
	}
	return false;
};

const sslEnabled = toBool(process.env.DATABASE_SSL);
const sslRejectUnauthorized = toBool(process.env.DATABASE_SSL_REJECT_UNAUTHORIZED);

const ssl =
	sslEnabled || env === 'production'
		? {
				rejectUnauthorized: sslRejectUnauthorized,
			}
		: undefined;

const migrationsDir = join(__dirname, 'src', 'database', 'migrations', '*.{ts,js}');
const entitiesDir = join(__dirname, 'src', 'entities', '**', '*.entity.{ts,js}');
const subscribersDir = join(__dirname, 'src', 'subscribers', '**', '*.{ts,js}');

export const dataSource = new DataSource({
	type: 'postgres',
	url: process.env.DATABASE_URL || undefined,
	host: process.env.DATABASE_URL ? undefined : process.env.DATABASE_HOST,
	port: process.env.DATABASE_URL ? undefined : Number(process.env.DATABASE_PORT ?? 5432),
	username: process.env.DATABASE_URL ? undefined : process.env.DATABASE_USERNAME,
	password: process.env.DATABASE_URL ? undefined : process.env.DATABASE_PASSWORD,
	database: process.env.DATABASE_URL ? undefined : process.env.DATABASE_NAME,
	synchronize: false,
	migrationsRun: false,
	entities: [entitiesDir],
	migrations: [migrationsDir],
	subscribers: [subscribersDir],
	migrationsTableName: 'migrations',
	migrationsTransactionMode: 'all',
	logging: toBool(process.env.TYPEORM_LOGGING)
		? 'all'
		: env === 'production'
			? ['error', 'warn']
			: ['error', 'warn', 'log', 'migration', 'schema'],
	extra: ssl ? { ssl } : undefined,
	schema: process.env.DATABASE_SCHEMA || 'public',
});
