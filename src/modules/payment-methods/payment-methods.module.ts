import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentMethodsController } from '@controllers/payment-methods/payment-methods.controller';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work/unit-of-work.service';

// Commands
import { CreatePaymentMethodHandler } from './handlers/commands/create-payment-method.handler';
import { CreatePaymentMethodWithCountryHandler } from './handlers/commands/create-payment-method-with-country.handler';
import { AssociatePaymentMethodWithCountryHandler } from './handlers/commands/associate-payment-method-with-country.handler';
import { RemovePaymentMethodFromCountryHandler } from './handlers/commands/remove-payment-method-from-country.handler';

// Queries
import { GetAllPaymentMethodsHandler } from './handlers/queries/get-all-payment-methods.handler';
import { GetPaymentMethodsByCountryHandler } from './handlers/queries/get-payment-methods-by-country.handler';
import { GetPaymentMethodWithCountriesHandler } from './handlers/queries/get-payment-method-with-countries.handler';
import { GetAllPaymentMethodsWithCountriesHandler } from './handlers/queries/get-all-payment-methods-with-countries.handler';

// Import the entities
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';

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
  ],
  controllers: [PaymentMethodsController],
  providers: [PaymentMethodsRepository, UnitOfWorkService, ...CommandHandlers, ...QueryHandlers],
  exports: [PaymentMethodsRepository],
})
export class PaymentMethodsModule {}
