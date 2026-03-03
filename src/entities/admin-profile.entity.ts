import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { UserEntity } from './user.entity';

@Entity({
	name: 'admin_profile',
	comment: 'Internal metadata for administrative staff linked to a user',
})
export class AdminProfileEntity extends ApplicationEntity {
	@Column({ name: 'first_name', type: 'varchar', length: 255 })
	firstName: string;

	@Column({ name: 'last_name', type: 'varchar', length: 255 })
	lastName: string;

	@Column({
		name: 'phone_number',
		type: 'varchar',
		length: 20,
		nullable: true,
	})
	phoneNumber?: string;

	@Column({
		name: 'profile_picture_url',
		type: 'varchar',
		length: 500,
		nullable: true,
	})
	profilePictureUrl?: string;

	@Column({ name: 'job_title', type: 'varchar', length: 100, nullable: true })
	jobTitle?: string;

	@Column({
		name: 'department',
		type: 'varchar',
		length: 100,
		nullable: true,
	})
	department?: string;

	@Column({ name: 'metadata', type: 'jsonb', nullable: true })
	metadata?: Record<string, unknown>;

	@OneToOne(() => UserEntity, user => user.adminProfile, {
		onDelete: 'CASCADE',
	})
	@JoinColumn({
		name: 'user_id',
		referencedColumnName: 'id',
		foreignKeyConstraintName: 'fk_admin_profile_user',
	})
	user: UserEntity;

	get fullName(): string {
		return `${this.firstName} ${this.lastName}`.trim();
	}
}
