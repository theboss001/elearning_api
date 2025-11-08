import { Column, Entity, JoinColumn, ManyToOne, Index } from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { CountryEntity } from './country.entity';
import { PaymentMethodEntity } from './payment-method.entity';

@Entity({ name: 'country_payment_method' })
@Index(['paymentMethodId', 'countryId'])
export class CountryPaymentMethodEntity extends ApplicationEntity {
	@Column({ name: 'payment_method_id', type: 'uuid' })
	@Index()
	paymentMethodId: string;

	@Column({ name: 'country_id', type: 'uuid' })
	@Index()
	countryId: string;

	@ManyToOne(() => PaymentMethodEntity, methode => methode.countries)
	@JoinColumn({
		name: 'payment_method_id',
		referencedColumnName: 'id',
		foreignKeyConstraintName: 'FK_country_payment_method',
	})
	paymentMethod: PaymentMethodEntity;

	@ManyToOne(() => CountryEntity, country => country.paymentMethods)
	@JoinColumn({
		name: 'country_id',
		referencedColumnName: 'id',
		foreignKeyConstraintName: 'FK_payment_method_country',
	})
	country: CountryEntity;
}
