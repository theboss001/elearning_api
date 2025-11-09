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
	for (const role of BASE_ROLES) {
		await dataSource.query(
			`
        INSERT INTO "role" ("name", "description")
        VALUES ($1, $2)
        ON CONFLICT ("name")
        DO UPDATE SET "description" = EXCLUDED."description"
      `,
			[role.name, role.description ?? null],
		);
	}
}
