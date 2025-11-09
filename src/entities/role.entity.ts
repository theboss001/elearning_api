import { Entity, Column, Index, ManyToMany, JoinTable, Unique } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserEntity } from './user.entity';
import { PermissionEntity } from './permission.entity';

export enum RoleName {
	STUDENT = 'STUDENT',
	INSTRUCTOR = 'INSTRUCTOR',
	ADMIN = 'ADMIN',
}

@Entity({ name: 'role', comment: 'Base RBAC roles for platform users' })
@Unique(['name'])
export class RoleEntity extends ApplicationEntity {
	@Index()
	@Column({ type: 'varchar', length: 100 })
	name: RoleName | string;

	@Column({ type: 'text', nullable: true })
	description?: string;

	@ManyToMany(() => UserEntity, user => user.roles, { cascade: false })
	users: UserEntity[];

	@ManyToMany(() => PermissionEntity, permission => permission.roles, {
		cascade: ['insert', 'update'],
	})
	@JoinTable({
		name: 'role_permissions',
		joinColumn: {
			name: 'role_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'permission_id',
			referencedColumnName: 'id',
		},
	})
	permissions?: PermissionEntity[];
}
