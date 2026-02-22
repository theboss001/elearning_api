import { Module } from "@nestjs/common";
import { CountryPaymentMethodEntity } from "@entities/country-payment-method.entity";
import { PaymentMethodEntity } from "@entities/payment-method.entity";
import { ExceptionsModule } from "@exceptions/Exceptions.module";
import { CqrsModule } from "@nestjs/cqrs";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PaymentMethodsRepository } from "@repositories/payment-methods-repository";
import { UnitOfWorkService } from "@repositories/unit-of-work";
import { AppTranslationModule } from "@services/i18n";
import { CreatePaymentMethodHandler, CreatePaymentMethodWithCountryHandler, AssociatePaymentMethodWithCountryHandler, RemovePaymentMethodFromCountryHandler, GetAllPaymentMethodsHandler, GetPaymentMethodsByCountryHandler, GetPaymentMethodWithCountriesHandler, GetAllPaymentMethodsWithCountriesHandler } from "./handlers";
import { PaymentMethodsController } from "./payment-methods.controller";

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
	providers: [PaymentMethodsRepository, UnitOfWorkService, ...CommandHandlers, ...QueryHandlers],
	exports: [PaymentMethodsRepository],
})
export class PaymentMethodsModule {}
