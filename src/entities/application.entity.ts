import {
	PrimaryGeneratedColumn,
	CreateDateColumn,
	UpdateDateColumn,
	DeleteDateColumn,
} from 'typeorm';
import { IApplicationEntity } from '../interfaces/IEntities';

export abstract class ApplicationEntity implements IApplicationEntity {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@CreateDateColumn({ name: 'created_at', nullable: false })
	createdAt: Date;

	@UpdateDateColumn({ name: 'updated_at', nullable: true })
	updatedAt?: Date;

	@DeleteDateColumn({ name: 'deleted_at', nullable: true })
	deletedAt?: Date;

	getSubjectType(): string {
		return this.constructor.name.replace('Entity', '');
	}
}
