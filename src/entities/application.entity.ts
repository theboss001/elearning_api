import { PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export interface IApplicationEntity {
  id: string;

  createAt: Date;
  
  updatedAt?: Date;

  deletedAt?: Date;
}

export class ApplicationEntity implements IApplicationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({name: 'created_at', nullable: false})
  createAt: Date;

  @CreateDateColumn({name: 'updated_at', update: true, nullable: false})
  updatedAt?: Date;

  @CreateDateColumn({name: 'deleted_at', nullable: true})
  deletedAt?: Date;
}
