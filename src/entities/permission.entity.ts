import { Entity, Column, ManyToMany, Unique } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { RoleEntity } from './role.entity';
import { AdminRoleEntity } from './admin-role.entity';

@Entity({ name: 'permission', comment: 'RBAC permissions applied to roles' })
@Unique(['name'])
export class PermissionEntity extends ApplicationEntity {
	@Column({ type: 'varchar', length: 150 })
	name: string;

	@Column({ type: 'text', nullable: true })
	description?: string;

	@ManyToMany(() => RoleEntity, role => role.permissions, { cascade: false })
	roles?: RoleEntity[];

	@ManyToMany(() => AdminRoleEntity, adminRole => adminRole.permissions, {
		cascade: false,
	})
	adminRoles?: AdminRoleEntity[];
}
