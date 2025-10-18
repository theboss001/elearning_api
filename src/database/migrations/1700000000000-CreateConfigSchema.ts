import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateConfigSchema1700000000000 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		// Create config schema if it doesn't exist
		await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS config`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		// Drop config schema (be careful with this in production)
		await queryRunner.query(`DROP SCHEMA IF EXISTS config CASCADE`);
	}
}
