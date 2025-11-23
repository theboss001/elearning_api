import { config } from 'dotenv';

// Import other modules
import { CountriesSeed } from './seeds/countries-seed';
import { RolesSeed } from './seeds/roles-seed';
import { DataSource } from 'typeorm';
import { join } from 'path';
// Load environment-specific config FIRST
const env = process.env.NODE_ENV || 'development';

// Clear existing env vars and reload from the correct files
delete require.cache[require.resolve('dotenv/config')];
config({ path: `.env.${env}`, override: true });
config({ path: '.env' });

// Create datasource with properly loaded environment variables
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

const migrationsDir = join(__dirname, '../database/migrations/*.{ts,js}');
const entitiesDir = join(__dirname, '../entities/**/*.entity.{ts,js}');
const subscribersDir = join(__dirname, '../subscribers/**/*.{ts,js}');

const dataSource = new DataSource({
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

async function run() {
	// eslint-disable-next-line no-console
	console.log(`Starting seeding process in ${env} mode...`);

	try {
		// Initialize the datasource
		if (!dataSource.isInitialized) {
			await dataSource.initialize();
			// eslint-disable-next-line no-console
			console.log('Database connection established');
		}

		// eslint-disable-next-line no-console
		console.log('Seeding base roles...');
		await RolesSeed(dataSource);
		// eslint-disable-next-line no-console
		console.log('Roles seed completed.');

		// eslint-disable-next-line no-console
		console.log('Starting countries and languages seed...');
		await CountriesSeed(dataSource);
		// eslint-disable-next-line no-console
		console.log('Countries and languages seed completed.');

		// eslint-disable-next-line no-console
		console.log('All seeding completed successfully!');
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error('Seeding failed:', error);
		throw error;
	} finally {
		if (dataSource.isInitialized) {
			await dataSource.destroy();
			// eslint-disable-next-line no-console
			console.log('Database connection closed');
		}
	}
}

run().catch(error => {
	// eslint-disable-next-line no-console
	console.error(error);
	process.exit(1);
});
