import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { IActivityLog } from '../interfaces/index';
import { ActivityActionEnum, ActorTypeEnum } from '../enums/activity-log';
import { CountryEntity } from './country.entity';

@Entity({
	name: 'activity_log',
	comment: 'Logs user and system activities for auditing',
})
@Index(['subject', 'subjectId'], { unique: false })
@Index(['countryId'], { unique: false })
export class ActivityLogEntity extends ApplicationEntity implements IActivityLog {
	@Column({ type: 'varchar', length: 100 })
	subject: string;

	@Column({ name: 'country_id', type: 'uuid', nullable: false })
	countryId: string;

	@Column({ name: 'subject_id', type: 'uuid', nullable: false })
	subjectId: string;

	@Column({ type: 'enum', enum: ActivityActionEnum, nullable: false })
	action: ActivityActionEnum;

	@Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
	timestamp: Date;

	@Column({ type: 'jsonb', nullable: true })
	metadata?: Record<string, any>;

	@Column({
		name: 'country_name',
		type: 'varchar',
		length: 255,
		nullable: false,
	})
	countryName: string;

	@Column({ name: 'actor_id', type: 'uuid', nullable: true })
	actorId?: string;

	@Column({
		name: 'actor_type',
		type: 'enum',
		enum: ActorTypeEnum,
		nullable: false,
	})
	actorType: ActorTypeEnum;

	@Column({ type: 'varchar', length: 255, nullable: true })
	device?: string;

	@Column({
		name: 'user_agent',
		type: 'varchar',
		length: 255,
		nullable: true,
	})
	userAgent?: string;

	@ManyToOne(() => CountryEntity, country => country.activityLogs)
	@JoinColumn({
		name: 'country_id',
		referencedColumnName: 'id',
		foreignKeyConstraintName: 'fk_activity_log_country',
	})
	country: CountryEntity;
}
