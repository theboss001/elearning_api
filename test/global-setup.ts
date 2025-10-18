import { execSync } from 'child_process';
import { Client } from 'pg';

export default async function globalSetup() {
	console.log('Setting up global test environment...');

	// Set test environment variables
	process.env.NODE_ENV = 'test';
	process.env.APP_ENV = 'test';
	process.env.DATABASE_SYNCHRONIZE = 'true';
	process.env.DATABASE_LOGGING = 'false';

	try {
		// Create database schemas before anything else
		console.log('Creating database schemas...');
		const client = new Client({
			host: process.env.DATABASE_HOST || 'localhost',
			port: parseInt(process.env.DATABASE_PORT || '5432'),
			database: process.env.DATABASE_NAME || 'elearning_test',
			user: process.env.DATABASE_USERNAME || 'postgres',
			password: process.env.DATABASE_PASSWORD || 'postgres',
		});

		await client.connect();
		await client.query('CREATE SCHEMA IF NOT EXISTS config');
		await client.end();
		console.log('Database schemas created successfully');

		// Build the application
		console.log('Building application...');
		execSync('npm run build', { stdio: 'inherit' });

		console.log('Global setup completed successfully');
	} catch (error) {
		console.error('Global setup failed:', error);
		process.exit(1);
	}
}
