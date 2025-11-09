import { MigrationInterface, QueryRunner } from 'typeorm';

const BASE_ROLES = [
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

export class SeedBaseRoles1731121560000 implements MigrationInterface {
	public readonly name = 'SeedBaseRoles1731121560000';

	public async up(queryRunner: QueryRunner): Promise<void> {
		for (const role of BASE_ROLES) {
			await queryRunner.query(
				`
          INSERT INTO "role" ("name", "description")
          VALUES ($1, $2)
          ON CONFLICT ("name") DO NOTHING
        `,
				[role.name, role.description],
			);
		}
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		const roleNames = BASE_ROLES.map(role => role.name);
		await queryRunner.query(
			`
        DELETE FROM "role"
        WHERE "name" = ANY($1)
      `,
			[roleNames],
		);
	}
}
