import { Entity, Column, ManyToMany, JoinTable } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { BadgeTypeEnum, BadgeLevelEnum } from '../enums/entities-enums';
import { IBadge } from '../interfaces/index';
import { InstructorProfileEntity } from './instructor-profile.entity';

@Entity({
	name: 'badge',
	comment: 'Badges earned by instructors for achievements and recognitions',
})
export class BadgeEntity extends ApplicationEntity implements IBadge {
	@Column({ type: 'varchar', length: 100, nullable: false })
	name: string;

	@Column({ type: 'text', nullable: true })
	description?: string;

	@Column({
		name: 'badge_type',
		type: 'enum',
		enum: BadgeTypeEnum,
		nullable: false,
	})
	type: BadgeTypeEnum;

	@Column({
		name: 'badge_level',
		type: 'enum',
		enum: BadgeLevelEnum,
		nullable: false,
	})
	level: BadgeLevelEnum;

	@Column({
		name: 'icon_url',
		type: 'varchar',
		length: 500,
		nullable: false,
	})
	iconUrl: string;

	@Column({ type: 'varchar', length: 50, nullable: false })
	color: string;

	@Column({ name: 'points_required', type: 'int', nullable: false })
	pointsRequired: number;

	@Column({ name: 'is_active', type: 'boolean', default: true })
	isActive: boolean;

	@Column({
		name: 'display_order',
		type: 'int',
		nullable: true,
		default: 0,
	})
	displayOrder: number;

	@ManyToMany(() => InstructorProfileEntity, instructorProfile => instructorProfile.badges, {
		nullable: true,
	})
	@JoinTable({
		name: 'instructor_badge',
		joinColumn: {
			name: 'badge_id',
			referencedColumnName: 'id',
		},
		inverseJoinColumn: {
			name: 'instructor_profile_id',
			referencedColumnName: 'id',
		},
	})
	instructorProfiles: InstructorProfileEntity[];
}
