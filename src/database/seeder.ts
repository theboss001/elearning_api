import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { CountriesSeed } from './seeds/countries-seed';
import { RolesSeed } from './seeds/roles-seed';

async function run() {
	const app = await NestFactory.createApplicationContext(AppModule, {
		logger: ['error', 'warn', 'log'],
	});

	const dataSource = app.get(DataSource);

	try {
		// eslint-disable-next-line no-console
		console.log('Seeding base roles...');
		await RolesSeed(dataSource);
		console.log('Roles seed completed.');

		console.log('Starting country seed...');
		await CountriesSeed(dataSource);
		// eslint-disable-next-line no-console
		console.log('Country seed completed.');
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error('Country seed failed:', error);
	} finally {
		await app.close();
		if (dataSource.isInitialized) {
			await dataSource.destroy();
		}
	}
}

run().catch(error => {
	// eslint-disable-next-line no-console
	console.error(error);
	process.exit(1);
});
