import type { DataSource } from 'typeorm';

interface SeedRole {
	name: string;
	description?: string;
}

const BASE_ROLES: SeedRole[] = [
	{
		name: 'STUDENT',
		description: 'Default role for learners and standard platform users',
	},
	{
		name: 'INSTRUCTOR',
		description: 'Role required to create and manage instructor content',
	},
	{
		name: 'ADMIN',
		description: 'Administrative role with access to management features',
	},
];

export async function RolesSeed(dataSource: DataSource): Promise<void> {
	// Use transaction to ensure data consistency
	const queryRunner = dataSource.createQueryRunner();
	await queryRunner.connect();
	await queryRunner.startTransaction();

	try {
		for (const role of BASE_ROLES) {
			await queryRunner.query(
				`
        INSERT INTO "role" ("name", "description")
        VALUES ($1, $2)
        ON CONFLICT ("name")
        DO UPDATE SET "description" = EXCLUDED."description"
        RETURNING id;
      `,
				[role.name, role.description ?? null],
			);
		}

		// Commit the transaction
		await queryRunner.commitTransaction();
		// eslint-disable-next-line no-console
		console.debug('Roles seed completed successfully');
	} catch (error) {
		// Rollback the transaction in case of error
		await queryRunner.rollbackTransaction();
		// eslint-disable-next-line no-console
		console.error('Roles seed failed, rolling back:', error);
		throw error;
	} finally {
		// Release the query runner
		await queryRunner.release();
	}
}
