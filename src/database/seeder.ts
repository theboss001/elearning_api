import { createPool, DatabasePool } from 'slonik';
import { CountriesSeed } from './seeds/countries-seed';
import * as dotenv from 'dotenv';
import * as path from 'path';

const envPath = path.resolve(__dirname, `../../.env.${process.env.NODE_ENV || 'development'}`);
dotenv.config({ path: envPath });

async function run() {
	const pool: DatabasePool = await createPool(
		`postgres://${process.env.DATABASE_USERNAME}:${process.env.DATABASE_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.DATABASE_NAME}`,
		{
			idleInTransactionSessionTimeout: 60000,
			connectionTimeout: 30000,
			ssl: { rejectUnauthorized: false },
		},
	);

	try {
		console.log('Début du seed des pays...');
		await CountriesSeed(pool);
		console.log('Seed terminé');
	} catch (err) {
		console.error('Erreur lors du seed:', err);
	} finally {
		await pool.end();
	}
}

run();
