import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { seedTestCountries } from './seeds/test-countries-seed';

async function runTestSeeder() {
	console.log('Starting test seeder...');

	try {
		const app = await NestFactory.createApplicationContext(AppModule);
		const dataSource = app.get(DataSource);

		// Create necessary schemas before synchronization
		console.log('Creating database schemas...');
		await dataSource.query(`CREATE SCHEMA IF NOT EXISTS config`);

		// Ensure database is synchronized before seeding
		console.log('Synchronizing database schema...');
		await dataSource.synchronize();

		await seedTestCountries(dataSource);

		await app.close();
		console.log('Test seeder completed successfully!');
		process.exit(0);
	} catch (error) {
		console.error(' Test seeder failed:', error);
		process.exit(1);
	}
}

runTestSeeder();
