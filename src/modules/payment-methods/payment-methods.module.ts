import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
	// Commands
	CreatePaymentMethodHandler,
	CreatePaymentMethodWithCountryHandler,
	AssociatePaymentMethodWithCountryHandler,
	RemovePaymentMethodFromCountryHandler,

	//Queries
	GetAllPaymentMethodsHandler,
	GetAllPaymentMethodsWithCountriesHandler,
	GetPaymentMethodsByCountryHandler,
	GetPaymentMethodWithCountriesHandler,
} from './handlers';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { PaymentMethodsController } from '@controllers/payment-methods';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppTranslationModule } from '@services/i18n';

// Import the entities

const CommandHandlers = [
	CreatePaymentMethodHandler,
	CreatePaymentMethodWithCountryHandler,
	AssociatePaymentMethodWithCountryHandler,
	RemovePaymentMethodFromCountryHandler,
];

const QueryHandlers = [
	GetAllPaymentMethodsHandler,
	GetPaymentMethodsByCountryHandler,
	GetPaymentMethodWithCountriesHandler,
	GetAllPaymentMethodsWithCountriesHandler,
];

@Module({
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([PaymentMethodEntity, CountryPaymentMethodEntity]),
		ExceptionsModule,
		AppTranslationModule,
	],
	controllers: [PaymentMethodsController],
	providers: [
		PaymentMethodsRepository,
		UnitOfWorkService,
		...CommandHandlers,
		...QueryHandlers,
	],
	exports: [PaymentMethodsRepository],
})
export class PaymentMethodsModule {}
