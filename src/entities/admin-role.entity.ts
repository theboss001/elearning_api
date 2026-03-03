import { Entity, Column, ManyToMany, JoinTable, Unique, Index } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserEntity } from './user.entity';
import { PermissionEntity } from './permission.entity';

export enum AdminRoleName {
	SUPER_ADMIN = 'SUPER_ADMIN',
	FINANCE_ADMIN = 'FINANCE_ADMIN',
	INSTRUCTOR_MANAGER = 'INSTRUCTOR_MANAGER',
	CONTENT_REVIEWER = 'CONTENT_REVIEWER',
	CONTENT_MANAGER = 'CONTENT_MANAGER',
	PRODUCT_MANAGER = 'PRODUCT_MANAGER',
	SUPPORT_ADMIN = 'SUPPORT_ADMIN',
	COMMUNITY_MANAGER = 'COMMUNITY_MANAGER',
}

@Entity({
	name: 'admin_role',
	comment: 'Department-level administrative roles',
})
@Unique(['name'])
export class AdminRoleEntity extends ApplicationEntity {
	@Index()
	@Column({ type: 'varchar', length: 120 })
	name: AdminRoleName | string;

	@Column({ type: 'text', nullable: true })
	description?: string;

	@ManyToMany(() => UserEntity, user => user.adminRoles, {
		cascade: false,
	})
	@JoinTable({
		name: 'user_admin_roles',
		joinColumn: {
			name: 'admin_role_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'user_id',
			referencedColumnName: 'id',
		},
	})
	users?: UserEntity[];

	@ManyToMany(() => PermissionEntity, permission => permission.adminRoles, {
		cascade: ['insert', 'update'],
	})
	@JoinTable({
		name: 'admin_role_permissions',
		joinColumn: {
			name: 'admin_role_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'permission_id',
			referencedColumnName: 'id',
		},
	})
	permissions?: PermissionEntity[];
}
