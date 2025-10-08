import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';
import { ApplicationEntity } from './application.entity';
import { Column, Entity, Index } from 'typeorm';

@Entity({ name: 'feature', schema: 'config', comment: 'Feature toggles for application functionalities' })
export class FeatureEntity extends ApplicationEntity {
	@Column({ type: 'varying character' })
	@Index({ unique: true })
	key: string;

	@Column({
		type: 'enum',
		enum: ScopeEnum,
	})
	@Index()
	scope: ScopeEnum;

	@Column({
		type: 'enum',
		enum: StateEnum,
	})
	@Index()
	state: StateEnum;

	@Column({
		type: 'enum',
		enum: FeatureTypeEnum,
	})
	@Index()
	type: FeatureTypeEnum;

	@Column({ type: 'boolean', default: false })
	enabled: boolean;

	@Column({ type: 'text', nullable: true })
	description?: string;
}
