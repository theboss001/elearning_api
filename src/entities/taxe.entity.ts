import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApplicationEntity, CountryEntity } from '.';
import { CourseOrderEntity } from './course-order.entity';

@Entity({ name: 'taxe', comment: 'Applied taxe' })
export class TaxeEntity extends ApplicationEntity {
  @Column({ type: 'decimal', precision: 4, scale: 2 })
  rate: number;

  @Column({ name: 'valid_from', type: 'timestamp', nullable: true })
  validFrom?: Date;

  @Column({ name: 'valid_to', type: 'timestamp', nullable: true })
  validTo?: Date;

  @Column({ name: 'country_id', type: 'uuid' })
  countryId: string;

  @ManyToOne(() => CountryEntity, (country) => country.taxes)
  @JoinColumn({
    name: 'country_id',
    foreignKeyConstraintName: 'FK_taxe_country',
    referencedColumnName: 'id',
  })
  country: CountryEntity;

  @OneToMany(() => CourseOrderEntity, (courseOrder) => courseOrder.taxe, {
    nullable: true,
    onDelete: 'RESTRICT',
    onUpdate: 'NO ACTION',
  })
  orders?: CourseOrderEntity[];
}
