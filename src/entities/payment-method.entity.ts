import { PaymentMethodProvidersEnum, PaymentMethodTypeEnum } from '../enums/entities-enums';
import { ApplicationEntity } from './application.entity';
import { PaymentEntity } from './payment.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { CountryPaymentMethodEntity } from './country-payment-method.entity';
import { PayoutEntity } from './payout.entity';

@Entity({
	name: 'payment_method',
	comment: 'any available payment method in user country',
})
export class PaymentMethodEntity extends ApplicationEntity {
	@Column({ type: 'enum', enum: PaymentMethodProvidersEnum })
	provider: PaymentMethodProvidersEnum;

	@Column({ type: 'enum', enum: PaymentMethodTypeEnum })
	type: PaymentMethodTypeEnum;

	@Column({ name: 'is_activated', type: 'boolean', default: false })
	isActivated: boolean;

	@OneToMany(() => CountryPaymentMethodEntity, countryMethodes => countryMethodes.paymentMethod, {
		nullable: false,
		onDelete: 'RESTRICT',
		onUpdate: 'NO ACTION',
	})
	countries: CountryPaymentMethodEntity[];

	@OneToMany(() => PaymentEntity, payment => payment.paymentMethod, {
		nullable: true,
		onDelete: 'RESTRICT',
		onUpdate: 'CASCADE',
	})
	payments?: PaymentEntity[];

	@OneToMany(() => PayoutEntity, payout => payout.paymentMethod, {
		nullable: true,
	})
	payouts?: PayoutEntity[];
}
